#!/usr/bin/env node
/**
 * Keep public/_headers' /* security block in sync with src/lib/security-headers.ts.
 *
 * Usage: node --experimental-strip-types scripts/sync-security-headers.mjs
 * Also invoked from npm run build before astro build.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const headersPath = path.join(root, 'public/_headers');
const modulePath = path.join(root, 'src/lib/security-headers.ts');

const { securityHeadersFileLines } = await import(pathToFileURL(modulePath).href);

const BEGIN = '# BEGIN security-headers (generated — edit src/lib/security-headers.ts)';
const END = '# END security-headers';

const block = [
  BEGIN,
  '/*',
  ...securityHeadersFileLines(),
  END,
  '',
].join('\n');

const existing = readFileSync(headersPath, 'utf8');
const beginIdx = existing.indexOf(BEGIN);
const endIdx = existing.indexOf(END);

let next;
if (beginIdx !== -1 && endIdx !== -1 && endIdx > beginIdx) {
  const afterEnd = existing.indexOf('\n', endIdx);
  const endCut = afterEnd === -1 ? existing.length : afterEnd + 1;
  next = existing.slice(0, beginIdx) + block + existing.slice(endCut);
} else {
  next = `${block}${existing.startsWith('\n') ? existing.slice(1) : existing}`;
}

if (next !== existing) {
  writeFileSync(headersPath, next);
  console.log('Updated public/_headers security block from src/lib/security-headers.ts');
} else {
  console.log('public/_headers security block already in sync');
}
