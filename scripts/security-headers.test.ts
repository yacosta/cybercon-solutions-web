/**
 * Header policy tests. Unit checks import the shared module. Route checks
 * request the built Worker through wrangler's local runtime (Miniflare).
 *
 * Run after `npm run build`: npm run test:headers
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { unstable_dev, type Unstable_DevWorker } from 'wrangler';
import {
  CSP_SOURCES,
  ENFORCE_CSP,
  HSTS_VALUE,
  PERMISSIONS_POLICY,
  contentSecurityPolicy,
  finalizeWorkerResponse,
  inlineScriptHashes,
  staticAssetHeaderBlock,
} from '../src/lib/security-headers.ts';
import { stripUrlQuery, summarizeCspReports } from '../src/lib/csp-report.ts';

const root = path.resolve(import.meta.dirname, '..');

function inventoryRows(markdown: string): { source: string; directives: string[] }[] {
  const rows: { source: string; directives: string[] }[] = [];
  let inTable = false;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('| source |')) {
      inTable = true;
      continue;
    }
    if (!inTable) continue;
    if (line.startsWith('| ---')) continue;
    if (!line.startsWith('| `')) break;
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    rows.push({
      source: cells[0].replaceAll('`', ''),
      directives: cells[1].split(',').map((part) => part.trim()),
    });
  }
  return rows;
}

function directive(policy: string, name: string): string {
  const part = policy.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${name} `) || item === name);
  assert.ok(part, `missing ${name}`);
  return part;
}

describe('policy module', () => {
  test('inventory matches CSP_SOURCES', async () => {
    const markdown = await readFile(path.join(root, 'docs/security/SECURITY-ASSESSMENT.md'), 'utf8');
    const rows = inventoryRows(markdown);
    assert.deepEqual(
      rows.map((row) => ({ source: row.source, directives: row.directives })),
      CSP_SOURCES.map((entry) => ({
        source: entry.source,
        directives: [...entry.directives],
      })),
    );
  });

  test('static _headers block matches the module', async () => {
    const headers = await readFile(path.join(root, 'public/_headers'), 'utf8');
    const start = headers.indexOf('# BEGIN generated-security-headers');
    const end = headers.indexOf('# END generated-security-headers');
    assert.ok(start >= 0 && end > start);
    const block = headers.slice(start, headers.indexOf('\n', end) + 1);
    assert.equal(block, staticAssetHeaderBlock());
  });

  test('report-only policy hashes inline scripts and skips unsafe script sources', async () => {
    assert.equal(ENFORCE_CSP, false);
    assert.equal(HSTS_VALUE, 'max-age=31536000');
    assert.equal(HSTS_VALUE.includes('includeSubDomains'), false);
    assert.equal(HSTS_VALUE.includes('preload'), false);
    const hashes = await inlineScriptHashes('<script></script><script src="/app.js">ignored()</script>');
    assert.deepEqual(hashes, ["'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='"]);
    const policy = contentSecurityPolicy(hashes);
    const script = directive(policy, 'script-src');
    assert.match(script, /'sha256-47DEQpj8HBSa\+\/TImW\+5JCeuQeRkm5NMpJWZG3hSuFU='/)
    assert.equal(script.includes('unsafe-inline'), false);
    assert.equal(script.includes('unsafe-eval'), false);
    assert.equal(script.includes('strict-dynamic'), false);
    assert.match(directive(policy, 'style-src'), /unsafe-inline/);
    assert.match(policy, /frame-ancestors 'none'/);
    assert.match(policy, /form-action 'self'/);
    assert.match(policy, /report-uri \/api\/csp-report\//);
    assert.match(policy, /report-to csp-endpoint/);
    assert.equal(policy.includes('cdnjs.cloudflare.com'), false);
    assert.equal(policy.includes('calendly.com'), false);
    assert.equal(PERMISSIONS_POLICY.includes('autoplay=()'), false);
    assert.equal(PERMISSIONS_POLICY.includes('clipboard-write=()'), false);
    assert.match(PERMISSIONS_POLICY, /camera=\(\)/);
    assert.match(PERMISSIONS_POLICY, /microphone=\(\)/);
  });

  test('strips query strings from CSP reports', () => {
    assert.equal(stripUrlQuery('https://cybercon-solutions.com/client/callback?code=secret&state=abc'), 'https://cybercon-solutions.com/client/callback');
    assert.equal(stripUrlQuery('/api/health/detail/?token=nope'), '/api/health/detail/');
    const [summary] = summarizeCspReports({
      'csp-report': {
        'document-uri': 'https://cybercon-solutions.com/?q=1',
        'violated-directive': 'script-src',
        'blocked-uri': 'https://evil.example/a.js?x=1',
      },
    });
    assert.equal(summary.document, 'https://cybercon-solutions.com/');
    assert.equal(summary.blocked, 'https://evil.example/a.js');
    assert.equal(summary.directive, 'script-src');
  });

  test('https HTML gets HSTS and hashes; APIs get CORP; cookies are no-store', async () => {
    const html = await finalizeWorkerResponse(
      new Request('https://cybercon-solutions.com/'),
      new Response('<html><script>var x = 1;</script></html>', {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      }),
    );
    assert.equal(html.headers.get('strict-transport-security'), HSTS_VALUE);
    assert.match(html.headers.get('content-security-policy-report-only') ?? '', /sha256-/);
    assert.equal(html.headers.get('content-security-policy'), null);
    assert.equal(html.headers.get('cross-origin-opener-policy'), 'same-origin');
    assert.equal(html.headers.get('x-frame-options'), 'DENY');
    assert.equal(html.headers.get('cross-origin-resource-policy'), null);
    assert.equal(html.headers.get('cache-control'), null);

    const http = await finalizeWorkerResponse(
      new Request('http://127.0.0.1/'),
      new Response('ok', { headers: { 'content-type': 'text/plain' } }),
    );
    assert.equal(http.headers.get('strict-transport-security'), null);

    const api = await finalizeWorkerResponse(
      new Request('https://cybercon-solutions.com/api/health/'),
      new Response('{}', { headers: { 'content-type': 'application/json' } }),
    );
    assert.equal(api.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(api.headers.get('cache-control'), null);

    const authed = await finalizeWorkerResponse(
      new Request('https://cybercon-solutions.com/api/health/detail/'),
      new Response('{}', { status: 404, headers: { 'content-type': 'application/json' } }),
    );
    assert.equal(authed.headers.get('cache-control'), 'no-store');
    assert.equal(authed.headers.get('cloudflare-cdn-cache-control'), 'no-store');

    const cookie = await finalizeWorkerResponse(
      new Request('https://cybercon-solutions.com/blog/'),
      new Response('hi', { headers: { 'content-type': 'text/plain', 'set-cookie': 'a=b; Path=/' } }),
    );
    assert.equal(cookie.headers.get('cache-control'), 'no-store');
  });
});

describe('built worker', { timeout: 180_000 }, () => {
  let worker: Unstable_DevWorker;

  before(async () => {
    worker = await unstable_dev(path.join(root, 'dist/server/entry.mjs'), {
      config: path.join(root, 'dist/server/wrangler.json'),
      ip: '127.0.0.1',
      port: 8791,
      local: true,
      inspect: false,
      logLevel: 'error',
      experimental: { disableExperimentalWarning: true, showInteractiveDevSession: false },
    });
  });

  after(async () => {
    await worker?.stop();
  });

  async function get(pathname: string, init?: RequestInit): Promise<Response> {
    return worker.fetch(`https://cybercon-solutions.com${pathname}`, {
      redirect: 'manual',
      ...init,
    });
  }

  function assertCommon(headers: Headers, options: { corp?: boolean; noStore?: boolean; html?: boolean }) {
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(headers.get('x-frame-options'), 'DENY');
    assert.equal(headers.get('cross-origin-opener-policy'), 'same-origin');
    assert.match(headers.get('permissions-policy') ?? '', /geolocation=\(\)/);
    assert.equal(headers.get('permissions-policy')?.includes('autoplay=()'), false);
    // wrangler dev serves the Worker over HTTP, so HSTS is correctly omitted.
    // The https case is covered on finalizeWorkerResponse above.
    const hsts = headers.get('strict-transport-security');
    assert.equal(hsts === null || hsts === HSTS_VALUE, true);
    assert.equal(hsts?.includes('includeSubDomains') ?? false, false);
    assert.equal(hsts?.includes('preload') ?? false, false);
    const reportOnly = headers.get('content-security-policy-report-only') ?? '';
    assert.match(reportOnly, /frame-ancestors 'none'/);
    assert.match(reportOnly, /default-src 'self'/);
    assert.equal(headers.get('content-security-policy'), null);
    assert.match(headers.get('reporting-endpoints') ?? '', /\/api\/csp-report\//);
    const script = directive(reportOnly, 'script-src');
    assert.equal(script.includes('unsafe-inline'), false);
    assert.equal(script.includes('unsafe-eval'), false);
    if (options.html) assert.match(script, /sha256-/);
    if (options.corp) assert.equal(headers.get('cross-origin-resource-policy'), 'same-origin');
    else assert.equal(headers.get('cross-origin-resource-policy'), null);
    if (options.noStore) assert.equal(headers.get('cache-control'), 'no-store');
  }

  test('home, blog, and service HTML', async () => {
    for (const pathname of [
      '/',
      '/blog/email-security-spf-dkim-dmarc/',
      '/services/managed-it/',
    ]) {
      const response = await get(pathname);
      assert.equal(response.status, 200, pathname);
      assert.match(response.headers.get('content-type') ?? '', /text\/html/);
      assertCommon(response.headers, { html: true });
      const body = await response.text();
      assert.match(body, /<html/i);
    }
  });

  test('public API, portal, auth callback, redirect, and 404', async () => {
    const health = await get('/api/health/');
    assert.equal(health.status, 200);
    assert.match(health.headers.get('content-type') ?? '', /application\/json/);
    assertCommon(health.headers, { corp: true });
    const healthBody = await health.json() as { ok?: boolean };
    assert.equal(healthBody.ok, true);
    assert.equal('time' in healthBody, true);

    const portal = await get('/client/');
    assert.equal(portal.status, 503);
    assertCommon(portal.headers, { corp: true, noStore: true });

    // Auth0 is unset in this runtime, so the portal fails closed before the callback route.
    const callback = await get('/client/callback/');
    assert.equal(callback.status, 503);
    assertCommon(callback.headers, { corp: true, noStore: true });

    const logout = await get('/client/logout/');
    assert.equal(logout.status, 503);
    assertCommon(logout.headers, { corp: true, noStore: true });

    // Legacy .html URLs stay on the asset router (excluded from run_worker_first)
    // so public/_redirects can 301 them. The generated _headers block supplies
    // the same baseline the Worker sets on slash URLs.
    const redirect = await get('/privacy.html');
    assert.equal(redirect.status, 301);
    assert.equal(new URL(redirect.headers.get('location') ?? '', 'https://cybercon-solutions.com').pathname, '/privacy/');
    assertCommon(redirect.headers, {});

    const missing = await get('/this-page-does-not-exist-phase3/');
    assert.equal(missing.status, 404);
    assert.match(missing.headers.get('content-type') ?? '', /text\/html/);
    assertCommon(missing.headers, { html: true });
  });

  test('robots.txt and sitemap keep their types', async () => {
    const robots = await get('/robots.txt');
    assert.equal(robots.status, 200);
    assert.match(robots.headers.get('content-type') ?? '', /text\/plain/);
    const robotsBody = await robots.text();
    assert.match(robotsBody, /User-agent: \*/);
    assert.equal(robotsBody.includes('<html'), false);

    const sitemap = await get('/sitemap.xml');
    assert.equal(sitemap.status, 200);
    const sitemapType = sitemap.headers.get('content-type') ?? '';
    assert.match(sitemapType, /xml/);
    assert.equal(sitemapType.includes('text/html'), false);
    const sitemapBody = await sitemap.text();
    assert.match(sitemapBody, /<sitemapindex|<urlset/);
  });

  test('CSP report endpoint caps the body and accepts a summary', async () => {
    const ok = await worker.fetch('https://cybercon-solutions.com/api/csp-report/', {
      method: 'POST',
      headers: { 'content-type': 'application/csp-report' },
      body: JSON.stringify({
        'csp-report': {
          'document-uri': 'https://cybercon-solutions.com/?secret=1',
          'blocked-uri': 'https://evil.example/a.js?token=2',
          'violated-directive': 'script-src',
        },
      }),
    });
    assert.equal(ok.status, 204);
    assertCommon(ok.headers, { corp: true, noStore: true });

    const huge = await worker.fetch('https://cybercon-solutions.com/api/csp-report/', {
      method: 'POST',
      headers: { 'content-type': 'application/csp-report', 'content-length': '11000' },
      body: 'x'.repeat(11_000),
    });
    assert.equal(huge.status, 413);

    const getReport = await get('/api/csp-report/');
    assert.equal(getReport.status, 405);
  });

  test('Sec-GPC sets a cookie and no-store', async () => {
    const response = await get('/', { headers: { 'sec-gpc': '1' } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('set-cookie') ?? '', /cybercon_gpc=1/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});
