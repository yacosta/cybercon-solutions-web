#!/usr/bin/env node
/**
 * Attach mta-sts.cybercon-solutions.com to the Worker after deploy.
 *
 * Does not write DNS. Discovery TXT, TLS-RPT, SPF, and DMARC stay manual.
 * See docs/security/DNS-EMAIL-REMEDIATION.md.
 *
 * The policy body is served by the Worker from MTA_STS_MODE (default testing).
 * Does not replace other Worker domains.
 *
 * Env (GitHub deploy already sets these):
 *   CLOUDFLARE_API_TOKEN
 *   CLOUDFLARE_ACCOUNT_ID
 *   CLOUDFLARE_ZONE_ID     default 41a145bf2688a227f9e321a31055fe19
 */

import { cloudflareAuthHeaders } from './lib/cloudflare-api-token.mjs';

const API = 'https://api.cloudflare.com/client/v4';
const ZONE_ID = (process.env.CLOUDFLARE_ZONE_ID || '41a145bf2688a227f9e321a31055fe19').trim();
const ACCOUNT_ID = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
const SERVICE = 'cybercon-solutions-web';
const HOST = 'mta-sts.cybercon-solutions.com';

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

const available = tokens();
if (available.length === 0) {
  console.error('No Cloudflare token set. Attach this custom domain by hand if it is missing:');
  console.error(`  ${HOST}  custom domain on Worker ${SERVICE}`);
  console.error('DNS records are not written by this script. See docs/security/DNS-EMAIL-REMEDIATION.md');
  process.exit(1);
}

try {
  await attachHost(available[0].token);
  console.log('DNS was not changed. Publish TLS-RPT, then the _mta-sts TXT, from docs/security/DNS-EMAIL-REMEDIATION.md');
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  console.error(`Custom domain still required: ${HOST} on Worker ${SERVICE}`);
  process.exit(1);
}
