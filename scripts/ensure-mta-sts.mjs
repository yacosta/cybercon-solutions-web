#!/usr/bin/env node
/**
 * Publish MTA-STS for cybercon-solutions.com after a Worker deploy.
 *
 * The Worker proxies https://mta-sts.protonmail.ch/.well-known/mta-sts.txt.
 * This script attaches mta-sts.cybercon-solutions.com and writes:
 *   _mta-sts CNAME _mta-sts.protonmail.ch
 *   _smtp._tls TXT v=TLSRPTv1; rua=mailto:info@…,https://reports.proton.me/reports/smtptls
 *
 * The CNAME follows Proton's policy id, so it does not need a bump when Proton rotates.
 * Does not replace other Worker domains.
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
const TLS_RPT =
  'v=TLSRPTv1; rua=mailto:info@cybercon-solutions.com,https://reports.proton.me/reports/smtptls';

const DNS_RECORDS = [
  { type: 'CNAME', name: '_mta-sts.cybercon-solutions.com', content: '_mta-sts.protonmail.ch' },
  { type: 'TXT', name: '_smtp._tls.cybercon-solutions.com', content: TLS_RPT },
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

async function upsertRecord(token, type, name, content) {
  const query = new URLSearchParams({ type, name });
  const listed = await cf(token, 'GET', `/zones/${ZONE_ID}/dns_records?${query}`);
  if (!listed.json?.success) {
    return { ok: false, error: `List ${type} ${name} failed (${listed.status}): ${apiError(listed.json)}` };
  }
  const rows = listed.json.result || [];
  const normalized = (value) => String(value || '').replace(/^"|"$/g, '').replace(/\.$/, '');
  const match = rows.find((row) => normalized(row.content) === normalized(content));
  if (match) {
    console.log(`${type} already set: ${name}`);
    return { ok: true };
  }
  if (rows.length > 1) {
    return { ok: false, error: `${name} has ${rows.length} ${type} records. Leaving them unchanged.` };
  }
  if (rows.length === 1) {
    const updated = await cf(token, 'PATCH', `/zones/${ZONE_ID}/dns_records/${rows[0].id}`, {
      type,
      name,
      content,
      ttl: 3600,
    });
    if (!updated.json?.success) {
      return { ok: false, error: `Update ${type} ${name} failed (${updated.status}): ${apiError(updated.json)}` };
    }
    console.log(`Updated ${type}: ${name}`);
    return { ok: true };
  }
  const created = await cf(token, 'POST', `/zones/${ZONE_ID}/dns_records`, {
    type,
    name,
    content,
    ttl: 3600,
  });
  if (!created.json?.success) {
    return { ok: false, error: `Create ${type} ${name} failed (${created.status}): ${apiError(created.json)}` };
  }
  console.log(`Created ${type}: ${name}`);
  return { ok: true };
}

function dnsEditForbidden(error) {
  return /403|10000|Authentication error/.test(error);
}

async function upsertWithFallback(type, name, content) {
  const errors = [];
  for (const { source, token } of tokens()) {
    const result = await upsertRecord(token, type, name, content);
    if (result.ok) return 'written';
    errors.push(`${source}: ${result.error}`);
  }
  if (errors.length > 0 && errors.every(dnsEditForbidden)) {
    console.warn(`Zone DNS edit is not on the deploy token. Add this ${type} in the Cloudflare dashboard:`);
    console.warn(`  ${name}  ${content}`);
    return 'manual';
  }
  throw new Error(errors.join('\n') || `No token could write ${type} ${name}`);
}

const available = tokens();
if (available.length === 0) {
  console.error('No Cloudflare token set. Publish these records by hand:');
  console.error(`  ${HOST}  custom domain on Worker ${SERVICE}`);
  for (const row of DNS_RECORDS) console.error(`  ${row.type} ${row.name}  ${row.content}`);
  process.exit(1);
}

try {
  await attachHost(available[0].token);
  const outcomes = [];
  for (const row of DNS_RECORDS) {
    outcomes.push(await upsertWithFallback(row.type, row.name, row.content));
  }
  if (outcomes.includes('manual')) {
    console.warn('MTA-STS stays off until the _mta-sts CNAME exists. Delete a TXT at that name first if one is present.');
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  console.error('Records still required:');
  console.error(`  ${HOST}  custom domain on Worker ${SERVICE}`);
  for (const row of DNS_RECORDS) console.error(`  ${row.type} ${row.name}  ${row.content}`);
  process.exit(1);
}
