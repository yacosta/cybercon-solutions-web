#!/usr/bin/env node
/**
 * Lightweight, dependency-free smoke checks that run after `npm run build` in
 * CI. These are not a substitute for real end-to-end testing (Playwright/axe/
 * Lighthouse) — see README "Recommended next steps for CI" — but they catch
 * regressions that have shipped before: a stale "coming soon" placeholder
 * build, a security-header rollback, or lead delivery silently reporting
 * success with no configured sink.
 *
 * Usage: node scripts/ci-smoke-checks.mjs
 */

import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { findCanonicalRedirectGaps } from './check-canonical-redirects.mjs';

const root = path.resolve(import.meta.dirname, '..');
const failures = [];

function fail(message) {
  failures.push(message);
}

function ok(message) {
  console.log(`  ok  ${message}`);
}

async function checkHomepageBuiltAndNotPlaceholder() {
  const label = 'dist/client/index.html exists and is not a placeholder';
  const indexPath = path.join(root, 'dist/client/index.html');
  if (!existsSync(indexPath)) {
    fail(`${label} — file not found (did \`npm run build\` run first?)`);
    return;
  }
  const html = await readFile(indexPath, 'utf8');
  const placeholders = ['Coming soon', 'Your new IT department is being built'];
  const found = placeholders.filter((needle) => html.includes(needle));
  if (found.length > 0) {
    fail(`${label} — found placeholder copy: ${found.join(', ')}`);
    return;
  }
  ok(label);
}

async function checkHealthDetailOrAboutPresent() {
  const label = 'detailed health route in source OR built about page';
  const detailRoute = path.join(root, 'src/pages/api/health/detail.ts');
  const aboutBuilt = path.join(root, 'dist/client/about/index.html');
  const aboutEsBuilt = path.join(root, 'dist/client/es/about/index.html');
  if (existsSync(detailRoute) || existsSync(aboutBuilt) || existsSync(aboutEsBuilt)) {
    ok(label);
    return;
  }
  fail(`${label} — neither src/pages/api/health/detail.ts nor a built /about/ page was found`);
}

async function checkSecurityHeaders() {
  const label = 'shared security headers wired in middleware + public/_headers';
  const middlewarePath = path.join(root, 'src/middleware.ts');
  const modulePath = path.join(root, 'src/lib/security-headers.ts');
  const headersPath = path.join(root, 'public/_headers');
  if (!existsSync(middlewarePath) || !existsSync(modulePath) || !existsSync(headersPath)) {
    fail(`${label} — missing middleware, security-headers module, or _headers`);
    return;
  }
  const middleware = await readFile(middlewarePath, 'utf8');
  const moduleSource = await readFile(modulePath, 'utf8');
  const headersFile = await readFile(headersPath, 'utf8');
  if (!middleware.includes("from './lib/security-headers'") || !middleware.includes('applySecurityHeaders')) {
    fail(`${label} — middleware must import and call applySecurityHeaders`);
    return;
  }
  if (
    !moduleSource.includes('CSP_POLICY_SENTINEL') ||
    !moduleSource.includes('buildCspPolicy') ||
    !moduleSource.includes('max-age=31536000')
  ) {
    fail(`${label} — security-headers module missing enforcing CSP builder or 1-year HSTS`);
    return;
  }
  if (moduleSource.includes('CSP_REPORT_ONLY_VALUE')) {
    fail(`${label} — Report-Only CSP must be removed (use enforcing Content-Security-Policy)`);
    return;
  }
  if (
    !moduleSource.includes("Cross-Origin-Resource-Policy', 'same-origin'") ||
    !moduleSource.includes("CSP_REPORT_PATH = '/api/csp-report/'") ||
    !moduleSource.includes('report-uri ${CSP_REPORT_PATH}') ||
    !moduleSource.includes('headers.set(\'Content-Security-Policy\', CSP_VALUE)')
  ) {
    fail(`${label} — missing CORP or CSP report-uri /api/csp-report/`);
    return;
  }
  const layout = await readFile(path.join(root, 'src/layouts/BaseLayout.astro'), 'utf8');
  if (layout.includes('name="generator"') || layout.includes('Astro.generator')) {
    fail(`${label} — BaseLayout must not emit the generator meta tag`);
    return;
  }
  if (!existsSync(path.join(root, 'src/pages/api/csp-report.ts'))) {
    fail(`${label} — src/pages/api/csp-report.ts is missing`);
    return;
  }
  const requiredInHeaders = [
    'X-Frame-Options: SAMEORIGIN',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy:',
    'Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options: nosniff',
    'Cross-Origin-Resource-Policy: same-origin',
    'Reporting-Endpoints: csp="/api/csp-report/"',
    '# BEGIN security-headers',
  ];
  const missing = requiredInHeaders.filter((needle) => !headersFile.includes(needle));
  if (missing.length > 0) {
    fail(`${label} — public/_headers missing: ${missing.join(', ')} (run npm run sync:security-headers)`);
    return;
  }
  if (headersFile.includes('Content-Security-Policy-Report-Only:')) {
    fail(`${label} — public/_headers still has Report-Only CSP`);
    return;
  }
  // public/_headers omits CSP (hashes are build-time); dist/client/_headers gets them from csp.mjs.
  const cspArtifact = path.join(root, 'dist/client/.well-known/csp-policy.txt');
  const distHeaders = path.join(root, 'dist/client/_headers');
  if (existsSync(cspArtifact)) {
    const policy = await readFile(cspArtifact, 'utf8');
    if (!policy.includes("default-src 'self'") || !policy.includes('sha256-')) {
      fail(`${label} — dist/client/.well-known/csp-policy.txt missing hashed enforcing CSP`);
      return;
    }
    if (/script-src[^;]*'unsafe-inline'/.test(policy)) {
      fail(`${label} — script-src must not contain 'unsafe-inline'`);
      return;
    }
    if (!policy.includes('report-uri /api/csp-report/') || !policy.includes('report-to csp')) {
      fail(`${label} — enforcing CSP must include report-uri /api/csp-report/ and report-to csp`);
      return;
    }
    if (/script-src[^;]*google-analytics\.com/.test(policy)) {
      fail(`${label} — script-src must not list www.google-analytics.com (gtag loads from googletagmanager.com)`);
      return;
    }
  } else if (existsSync(path.join(root, 'dist/client'))) {
    fail(`${label} — dist/client/.well-known/csp-policy.txt missing after build (run scripts/csp.mjs)`);
    return;
  }
  if (existsSync(distHeaders)) {
    const built = await readFile(distHeaders, 'utf8');
    if (built.includes('Content-Security-Policy-Report-Only:') || built.includes('@@CSP_ENFORCE_VALUE@@')) {
      fail(`${label} — dist/client/_headers still has Report-Only CSP or sentinel`);
      return;
    }
    const cspLine = built.split('\n').find((line) => line.startsWith('  Content-Security-Policy:'));
    if (!cspLine || !cspLine.includes('sha256-')) {
      fail(`${label} — dist/client/_headers missing hashed Content-Security-Policy`);
      return;
    }
    if (cspLine.length > 2000) {
      fail(`${label} — CSP _headers line is ${cspLine.length} chars; Cloudflare max is 2000`);
      return;
    }
  }
  ok(label);
}

async function checkLeadDeliveryFailsClosed() {
  const label = 'lead delivery refuses silent success without a configured sink';
  const leadDeliveryPath = path.join(root, 'src/lib/lead-delivery.ts');
  if (!existsSync(leadDeliveryPath)) {
    fail(`${label} — src/lib/lead-delivery.ts not found`);
    return;
  }
  const source = await readFile(leadDeliveryPath, 'utf8');
  if (!source.includes('Lead delivery is temporarily unavailable')) {
    fail(`${label} — expected error string not found`);
    return;
  }
  ok(label);
}

async function checkSecurityTxtAndTrustCenter() {
  const label = 'security.txt and Trust Center pages are published';
  const securityTxt = path.join(root, 'public/.well-known/security.txt');
  const trustEn = path.join(root, 'dist/client/trust/index.html');
  const trustEs = path.join(root, 'dist/client/es/trust/index.html');
  const headers = await readFile(path.join(root, 'public/_headers'), 'utf8');
  const redirects = await readFile(path.join(root, 'public/_redirects'), 'utf8');

  if (!existsSync(securityTxt)) {
    fail(`${label} — public/.well-known/security.txt missing`);
    return;
  }
  const body = await readFile(securityTxt, 'utf8');
  for (const needle of [
    'Contact: mailto:info@cybercon-solutions.com',
    'Expires:',
    'Canonical: https://cybercon-solutions.com/.well-known/security.txt',
    'Policy: https://cybercon-solutions.com/trust/',
    'Preferred-Languages: en, es',
  ]) {
    if (!body.includes(needle)) {
      fail(`${label} — security.txt missing ${needle}`);
      return;
    }
  }
  if (!headers.includes('/.well-known/security.txt') || !headers.includes('text/plain; charset=utf-8')) {
    fail(`${label} — _headers must serve security.txt as text/plain`);
    return;
  }
  if (!redirects.includes('/security.txt /.well-known/security.txt 301')) {
    fail(`${label} — /security.txt must 301 to /.well-known/security.txt`);
    return;
  }
  if (!existsSync(trustEn) || !existsSync(trustEs)) {
    fail(`${label} — built /trust/ or /es/trust/ missing (did \`npm run build\` run first?)`);
    return;
  }
  const builtSecurity = path.join(root, 'dist/client/.well-known/security.txt');
  if (existsSync(path.join(root, 'dist/client')) && !existsSync(builtSecurity)) {
    fail(`${label} — dist/client/.well-known/security.txt missing after build`);
    return;
  }
  ok(label);
}

function extractLocs(xml) {
  const locs = [];
  const re = /<loc>\s*([^<]+?)\s*<\/loc>/g;
  for (const match of xml.matchAll(re)) {
    locs.push(
      match[1]
        .trim()
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&apos;', "'"),
    );
  }
  return locs;
}

async function checkPlainTextSitemap() {
  const label = 'sitemap.txt matches XML locs and stays a bare URL list';
  const txtPath = path.join(root, 'dist/client/sitemap.txt');
  const publicPath = path.join(root, 'public/sitemap.txt');
  if (!existsSync(txtPath) || !existsSync(publicPath)) {
    fail(`${label} — dist/client/sitemap.txt or public/sitemap.txt missing`);
    return;
  }

  const built = await readFile(txtPath, 'utf8');
  const published = await readFile(publicPath, 'utf8');
  if (built !== published) {
    fail(`${label} — public/sitemap.txt differs from dist/client/sitemap.txt`);
    return;
  }
  if (!built.endsWith('\n') || built.includes('\n\n') || built.startsWith('\n')) {
    fail(`${label} — file must be one URL per line with a single trailing newline`);
    return;
  }

  const lines = built.trimEnd().split('\n');
  const bad = lines.filter(
    (line) =>
      !line.startsWith('https://cybercon-solutions.com/') ||
      line.includes(' ') ||
      line.includes('/search') ||
      line.includes('/client') ||
      line.includes('/api/') ||
      line.includes('/404') ||
      (line !== 'https://cybercon-solutions.com/' && !line.endsWith('/')),
  );
  if (bad.length > 0) {
    fail(`${label} — unexpected lines: ${bad.slice(0, 5).join(', ')}`);
    return;
  }
  if (lines[0] !== 'https://cybercon-solutions.com/') {
    fail(`${label} — first URL must be the homepage`);
    return;
  }

  const clientDir = path.join(root, 'dist/client');
  const names = await readdir(clientDir);
  const xmlUrls = new Set();
  for (const name of names) {
    if (!name.startsWith('sitemap') || !name.endsWith('.xml')) continue;
    const xml = await readFile(path.join(clientDir, name), 'utf8');
    if (xml.includes('<sitemapindex')) continue;
    for (const loc of extractLocs(xml)) xmlUrls.add(loc);
  }
  const txtUrls = new Set(lines);
  const missing = [...xmlUrls].filter((url) => !txtUrls.has(url));
  const extra = [...txtUrls].filter((url) => !xmlUrls.has(url));
  if (missing.length || extra.length) {
    fail(
      `${label} — drift vs XML (missing ${missing.length}, extra ${extra.length})`,
    );
    return;
  }

  const robots = await readFile(path.join(root, 'public/robots.txt'), 'utf8');
  const headers = await readFile(path.join(root, 'public/_headers'), 'utf8');
  if (!robots.includes('Sitemap: https://cybercon-solutions.com/sitemap.txt')) {
    fail(`${label} — robots.txt is missing the sitemap.txt directive`);
    return;
  }
  if (!robots.includes('Sitemap: https://cybercon-solutions.com/sitemap.xml')) {
    fail(`${label} — robots.txt is missing the sitemap.xml directive`);
    return;
  }
  if (!headers.includes('/sitemap.txt') || !headers.includes('text/plain; charset=utf-8')) {
    fail(`${label} — _headers must serve sitemap.txt as text/plain`);
    return;
  }

  const sitemapXml = path.join(clientDir, 'sitemap.xml');
  const sitemapIndex = path.join(clientDir, 'sitemap-index.xml');
  if (!existsSync(sitemapXml) || !existsSync(sitemapIndex)) {
    fail(`${label} — dist/client/sitemap.xml or sitemap-index.xml missing`);
    return;
  }
  const xmlAlias = await readFile(sitemapXml, 'utf8');
  const xmlIndex = await readFile(sitemapIndex, 'utf8');
  if (xmlAlias !== xmlIndex) {
    fail(`${label} — sitemap.xml must match sitemap-index.xml`);
    return;
  }
  if (!xmlAlias.includes('<sitemapindex') && !xmlAlias.includes('<urlset')) {
    fail(`${label} — sitemap.xml is not a valid sitemap document`);
    return;
  }

  ok(`${label} (${lines.length} URLs)`);
}

async function checkCanonicalRedirects() {
  const label = 'sitemap URLs have static 301s for non-slash, .html, and index.html';
  const gaps = findCanonicalRedirectGaps(
    await readFile(path.join(root, 'public/sitemap.txt'), 'utf8'),
    await readFile(path.join(root, 'public/_redirects'), 'utf8'),
  );
  if (gaps.length > 0) {
    fail(`${label} — ${gaps.slice(0, 8).join('; ')}`);
    return;
  }
  ok(label);
}

function checkCredentialFilesGitignored() {
  const label = 'credential env files are gitignored and .env.example stays tracked';
  const ignored = ['.env', '.env.local', '.env.production', '.dev.vars', '.dev.vars.local'];
  for (const file of ignored) {
    try {
      execFileSync('git', ['check-ignore', '-q', '--', file], { cwd: root });
    } catch {
      fail(`${label} — ${file} is not ignored`);
      return;
    }
  }
  try {
    execFileSync('git', ['check-ignore', '-q', '--', '.env.example'], { cwd: root });
    fail(`${label} — .env.example is ignored`);
    return;
  } catch {
    ok(label);
  }
}

async function main() {
  console.log('Running CI smoke checks…');
  checkCredentialFilesGitignored();
  await checkHomepageBuiltAndNotPlaceholder();
  await checkHealthDetailOrAboutPresent();
  await checkSecurityHeaders();
  await checkLeadDeliveryFailsClosed();
  await checkSecurityTxtAndTrustCenter();
  await checkPlainTextSitemap();
  await checkCanonicalRedirects();

  if (failures.length > 0) {
    console.error('\nSmoke checks failed:');
    for (const message of failures) {
      console.error(`  ✗ ${message}`);
    }
    process.exit(1);
  }

  console.log('\nAll smoke checks passed.');
}

main().catch((err) => {
  console.error(err.stack || err.message || err);
  process.exit(1);
});
