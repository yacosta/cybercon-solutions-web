#!/usr/bin/env node
/**
 * After `astro build`, inventory every HTML file under dist/client, hash each
 * remaining inline <script> (skip JSON-LD / external src), build the enforcing
 * Content-Security-Policy, and:
 *   1. Write it into dist/client/_headers (the full line, including the header
 *      name, must be ≤2000 chars — Cloudflare limit)
 *   2. Replace CSP_POLICY_SENTINEL inside dist/server so middleware matches
 *   3. Write dist/client/.well-known/csp-policy.txt for debugging / curl checks
 *
 * Usage: node --experimental-strip-types scripts/csp.mjs
 */

import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const clientDir = path.join(root, 'dist/client');
const serverDir = path.join(root, 'dist/server');
const headersPath = path.join(clientDir, '_headers');
const modulePath = path.join(root, 'src/lib/security-headers.ts');

const { buildCspPolicy, CSP_POLICY_SENTINEL } = await import(
  pathToFileURL(modulePath).href
);

function walkHtml(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkHtml(full, out);
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function sha256Script(body) {
  return `sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}`;
}

/** Collect executable inline script bodies. Skip src=, JSON-LD, importmap, etc. */
function inlineScriptBodies(html) {
  const bodies = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) {
    const attrs = match[1] || '';
    const body = match[2] ?? '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const typeMatch = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
    const type = (typeMatch?.[1] || 'text/javascript').trim().toLowerCase();
    if (
      type === 'application/ld+json' ||
      type === 'application/json' ||
      type === 'importmap' ||
      type === 'speculationrules' ||
      type.startsWith('text/template')
    ) {
      continue;
    }
    bodies.push(body);
  }
  return bodies;
}

/** Insert or replace the CSP line inside the security-headers block. */
function upsertCspInHeaders(fileText, policy) {
  const begin = '# BEGIN security-headers';
  const end = '# END security-headers';
  const beginIdx = fileText.indexOf(begin);
  const endIdx = fileText.indexOf(end);
  if (beginIdx === -1 || endIdx === -1 || endIdx <= beginIdx) {
    throw new Error('dist/client/_headers missing security-headers block markers');
  }

  let block = fileText.slice(beginIdx, endIdx);
  block = block
    .split('\n')
    .filter(
      (line) =>
        !/^\s*Content-Security-Policy(-Report-Only)?:/i.test(line) &&
        !line.includes('@@CSP_ENFORCE_VALUE@@'),
    )
    .join('\n');

  const headerLine = `  Content-Security-Policy: ${policy}`;
  if (headerLine.length <= 2000) {
    block = block.replace(
      /^( {2}X-Content-Type-Options:[^\n]*\n)/m,
      `$1${headerLine}\n`,
    );
    if (!/^ {2}Content-Security-Policy:/m.test(block)) {
      block = block.replace(/\n$/, '\n') + `${headerLine}\n`;
    }
  }

  return fileText.slice(0, beginIdx) + block + fileText.slice(endIdx);
}

if (!existsSync(clientDir)) {
  console.error('csp.mjs: dist/client missing — run astro build first');
  process.exit(1);
}

const htmlFiles = walkHtml(clientDir);
const hashSet = new Set();
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const body of inlineScriptBodies(html)) {
    hashSet.add(sha256Script(body));
  }
}

const hashes = [...hashSet].sort();
if (hashes.length === 0) {
  console.warn('csp.mjs: no inline scripts found — policy will rely on script-src origins only');
}

const policy = buildCspPolicy(hashes);
// Cloudflare rejects the whole _headers line, not the policy value alone.
const cspHeaderLine = `  Content-Security-Policy: ${policy}`;

if (cspHeaderLine.length > 2000) {
  console.error(
    `csp.mjs: _headers CSP line is ${cspHeaderLine.length} chars (policy ${policy.length}) — over Cloudflare's 2000 limit. Externalize more inline scripts.`,
  );
  process.exit(1);
}

// 1) Replace sentinel in the Worker bundle (middleware CSP_VALUE).
// buildCspPolicy already includes report-uri, so asset _headers and the Worker match.
// A bare-token replace covers a sentinel that esbuild folded into a longer string.
const quotedSentinel = JSON.stringify(CSP_POLICY_SENTINEL);
const quotedPolicy = JSON.stringify(policy);
const singleSentinel = `'${CSP_POLICY_SENTINEL}'`;
const singlePolicy = `'${policy.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
let serverReplacements = 0;
for (const file of walkFiles(serverDir)) {
  // Never rewrite .map files: single-quote JS escapes (\' ) are invalid JSON and
  // break `wrangler deploy` when upload_source_maps is enabled.
  if (!/\.(mjs|js)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  if (!text.includes(CSP_POLICY_SENTINEL)) continue;
  let next = text;
  if (next.includes(quotedSentinel)) next = next.split(quotedSentinel).join(quotedPolicy);
  if (next.includes(singleSentinel)) next = next.split(singleSentinel).join(singlePolicy);
  if (next.includes(CSP_POLICY_SENTINEL)) {
    next = next.split(CSP_POLICY_SENTINEL).join(policy);
  }
  if (next.includes(CSP_POLICY_SENTINEL)) {
    console.error(`csp.mjs: sentinel remained in ${file}`);
    process.exit(1);
  }
  writeFileSync(file, next);
  serverReplacements += 1;
}

if (serverReplacements === 0) {
  console.error(
    `csp.mjs: sentinel ${CSP_POLICY_SENTINEL} not found in dist/server — middleware CSP would stay broken`,
  );
  process.exit(1);
}

let workerHasReportUri = false;
for (const file of walkFiles(serverDir)) {
  if (!/\.(mjs|js)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  if (text.includes(CSP_POLICY_SENTINEL)) {
    console.error(`csp.mjs: sentinel remained in ${file}`);
    process.exit(1);
  }
  // esbuild keeps the suffix as a template: `; report-uri ${CSP_REPORT_PATH}`.
  const direct = text.includes('report-uri /api/csp-report/');
  const templated = text.includes('report-uri ${') && text.includes('"/api/csp-report/"');
  if (direct || templated) workerHasReportUri = true;
}
if (!workerHasReportUri) {
  console.error('csp.mjs: Worker bundle is missing report-uri /api/csp-report/');
  process.exit(1);
}

// 2) Write CSP into dist/client/_headers for prerendered ASSETS responses
if (existsSync(headersPath)) {
  const headersBefore = readFileSync(headersPath, 'utf8');
  const headersAfter = upsertCspInHeaders(headersBefore, policy);
  writeFileSync(headersPath, headersAfter);
  console.log(
    `csp.mjs: wrote Content-Security-Policy to dist/client/_headers (line ${cspHeaderLine.length} chars, policy ${policy.length})`,
  );
}

// 3) Debug artifact (also proves the build produced a hashed policy)
const wellKnown = path.join(clientDir, '.well-known');
mkdirSync(wellKnown, { recursive: true });
writeFileSync(path.join(wellKnown, 'csp-policy.txt'), `${policy}\n`);

console.log(
  `csp.mjs: enforced CSP with ${hashes.length} script hash(es) across ${htmlFiles.length} HTML file(s); patched ${serverReplacements} server file(s); _headers line ${cspHeaderLine.length} chars`,
);
