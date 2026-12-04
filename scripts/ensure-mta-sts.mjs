#!/usr/bin/env node
/**
 * Publish MTA-STS for cybercon-solutions.com after a Worker deploy.
 *
 * The policy file is public/.well-known/mta-sts.txt (same MX hosts as Proton).
 * This script attaches mta-sts.cybercon-solutions.com to the Worker and writes:
 *   _mta-sts TXT   v=STSv1; id=<STS_ID>
 *   _smtp._tls TXT v=TLSRPTv1; rua=mailto:info@cybercon-solutions.com
 *
 * Bump STS_ID when the policy file changes. Does not replace other Worker domains.
 *
 * Env (GitHub deploy already sets these):
 *   CLOUDFLARE_API_TOKEN   Workers custom domain + zone DNS
 *   CLOUDFLARE_ACCOUNT_ID
 *   CLOUDFLARE_ZONE_ID     default 41a145bf2688a227f9e321a31055fe19
 *   CLOUDFLARE_ZONE_API_TOKEN / CLOUDFLARE_FLUSH_CACHE  tried if the deploy token cannot edit DNS
 */

import { cloudflareAuthHeaders } from './lib/cloudflare-api-token.mjs';

const API = 'https://api.cloudflare.com/client/v4';
const ZONE_ID = (process.env.CLOUDFLARE_ZONE_ID || '41a145bf2688a227f9e321a31055fe19').trim();
const ACCOUNT_ID = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
const SERVICE = 'cybercon-solutions-web';
const HOST = 'mta-sts.cybercon-solutions.com';
const STS_ID = '20261204160000';
const STS_TXT = `v=STSv1; id=${STS_ID}`;
const TLS_RPT = 'v=TLSRPTv1; rua=mailto:info@cybercon-solutions.com';

const TXT_RECORDS = [
  { name: '_mta-sts.cybercon-solutions.com', content: STS_TXT },
  { name: '_smtp._tls.cybercon-solutions.com', content: TLS_RPT },
];

function tokens() {
  const out = [];
  for (const source of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ZONE_API_TOKEN', 'CLOUDFLARE_FLUSH_CACHE']) {
    const token = (process.env[source] || '').trim();
    if (token && !out.some((item) => item.token === token)) out.push({ source, token });
  }
  return out;
}

async function cf(token, method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: cloudflareAuthHeaders(token),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function apiError(json) {
  const errors = Array.isArray(json?.errors) ? json.errors : [];
  return errors.map((item) => `${item.code || ''} ${item.message || ''}`.trim()).join('; ') || 'request failed';
}

async function attachHost(token) {
  if (!ACCOUNT_ID) {
    throw new Error('CLOUDFLARE_ACCOUNT_ID is unset, so the mta-sts hostname was not attached.');
  }
  const listed = await cf(token, 'GET', `/accounts/${ACCOUNT_ID}/workers/domains`);
  if (!listed.json?.success) {
    throw new Error(`List Worker domains failed (${listed.status}): ${apiError(listed.json)}`);
  }
  const rows = listed.json.result || [];
  const ours = rows.filter((row) => row.service === SERVICE);
  const hostnames = ours.map((row) => row.hostname);
  console.log(`Worker domains: ${hostnames.join(', ') || '(none)'}`);
  if (hostnames.includes(HOST)) {
    console.log(`Custom domain already attached: ${HOST}`);
    return;
  }
  const taken = rows.find((row) => row.hostname === HOST);
  if (taken) {
    throw new Error(`${HOST} is already a custom domain on Worker "${taken.service}".`);
  }
  if (!hostnames.includes('cybercon-solutions.com')) {
    throw new Error('Refusing to update Worker domains because cybercon-solutions.com is not in the current set.');
  }
  const origins = [
    ...ours.map((row) => ({
      hostname: row.hostname,
      zone_id: row.zone_id,
      zone_name: row.zone_name,
    })),
    { hostname: HOST, zone_id: ZONE_ID, zone_name: 'cybercon-solutions.com' },
  ];
  const updated = await cf(
    token,
    'PUT',
    `/accounts/${ACCOUNT_ID}/workers/scripts/${SERVICE}/domains/records`,
    {
      override_scope: true,
      override_existing_origin: false,
      override_existing_dns_record: false,
      origins,
    },
  );
  if (!updated.json?.success) {
    throw new Error(`Attach ${HOST} failed (${updated.status}): ${apiError(updated.json)}`);
  }
  console.log(`Attached custom domain: ${HOST}`);
}

async function upsertTxt(token, name, content) {
  const query = new URLSearchParams({ type: 'TXT', name });
  const listed = await cf(token, 'GET', `/zones/${ZONE_ID}/dns_records?${query}`);
  if (!listed.json?.success) {
    return { ok: false, error: `List TXT ${name} failed (${listed.status}): ${apiError(listed.json)}` };
  }
  const rows = listed.json.result || [];
  const match = rows.find((row) => (row.content || '').replace(/^"|"$/g, '') === content);
  if (match) {
    console.log(`TXT already set: ${name}`);
    return { ok: true };
  }
  if (rows.length > 1) {
    return { ok: false, error: `${name} has ${rows.length} TXT records. Leaving them unchanged.` };
  }
  if (rows.length === 1) {
    const updated = await cf(token, 'PATCH', `/zones/${ZONE_ID}/dns_records/${rows[0].id}`, {
      type: 'TXT',
      name,
      content,
      ttl: 3600,
    });
    if (!updated.json?.success) {
      return { ok: false, error: `Update TXT ${name} failed (${updated.status}): ${apiError(updated.json)}` };
    }
    console.log(`Updated TXT: ${name}`);
    return { ok: true };
  }
  const created = await cf(token, 'POST', `/zones/${ZONE_ID}/dns_records`, {
    type: 'TXT',
    name,
    content,
    ttl: 3600,
  });
  if (!created.json?.success) {
    return { ok: false, error: `Create TXT ${name} failed (${created.status}): ${apiError(created.json)}` };
  }
  console.log(`Created TXT: ${name}`);
  return { ok: true };
}

function dnsEditForbidden(error) {
  return /403|10000|Authentication error/.test(error);
}

async function upsertTxtWithFallback(name, content) {
  const errors = [];
  for (const { source, token } of tokens()) {
    const result = await upsertTxt(token, name, content);
    if (result.ok) return 'written';
    errors.push(`${source}: ${result.error}`);
  }
  if (errors.length > 0 && errors.every(dnsEditForbidden)) {
    console.warn(`Zone DNS edit is not on the deploy token. Add this TXT in the Cloudflare dashboard:`);
    console.warn(`  ${name}  ${content}`);
    return 'manual';
  }
  throw new Error(errors.join('\n') || `No token could write TXT ${name}`);
}

const available = tokens();
if (available.length === 0) {
  console.error('No Cloudflare token set. Publish these records by hand:');
  console.error(`  ${HOST}  custom domain on Worker ${SERVICE}`);
  for (const row of TXT_RECORDS) console.error(`  TXT ${row.name}  ${row.content}`);
  process.exit(1);
}

try {
  await attachHost(available[0].token);
  const outcomes = [];
  for (const row of TXT_RECORDS) {
    outcomes.push(await upsertTxtWithFallback(row.name, row.content));
  }
  if (outcomes.includes('manual')) {
    console.warn('MTA-STS stays off until the _mta-sts TXT exists.');
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  console.error('Records still required:');
  console.error(`  ${HOST}  custom domain on Worker ${SERVICE}`);
  for (const row of TXT_RECORDS) console.error(`  TXT ${row.name}  ${row.content}`);
  process.exit(1);
}
