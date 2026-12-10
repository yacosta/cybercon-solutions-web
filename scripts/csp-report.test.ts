import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeCspReports } from '../src/lib/csp-report.ts';
import {
  CSP_REPORT_PATH,
  CSP_REPORT_SUFFIX,
  buildCspPolicy,
} from '../src/lib/security-headers.ts';

test('enforcing policy includes the report route and blocks inline scripts', () => {
  const policy = buildCspPolicy(["'sha256-abc'"]);
  assert.match(policy, /report-uri \/api\/csp-report\//);
  assert.match(policy, /report-to csp/);
  assert.equal(policy.includes('www.calendly.com'), false);
  assert.match(policy, /frame-src[^;]*https:\/\/calendly\.com/);
  assert.equal(/script-src[^;]*'unsafe-inline'/.test(policy), false);
  assert.match(policy, /script-src[^;]*'wasm-unsafe-eval'/);
  assert.equal(/script-src[^;]*google-analytics\.com/.test(policy), false);
  assert.match(policy, /img-src[^;]*https:\/\/www\.google-analytics\.com/);
  assert.match(policy, /connect-src[^;]*https:\/\/www\.google-analytics\.com/);
});

test('worker suffix points at the trailing-slash report route', () => {
  assert.equal(CSP_REPORT_PATH, '/api/csp-report/');
  assert.equal(
    CSP_REPORT_SUFFIX,
    '; report-uri /api/csp-report/; report-to csp',
  );
});

test('legacy csp-report drops query strings', () => {
  const lines = summarizeCspReports({
    'csp-report': {
      'effective-directive': 'script-src-elem',
      disposition: 'enforce',
      'blocked-uri': 'https://evil.example/lib.js?token=secret',
      'document-uri': 'https://cybercon-solutions.com/trust/?utm=1#top',
    },
  });
  assert.deepEqual(lines, [
    'script-src-elem enforce blocked=https://evil.example/lib.js document=https://cybercon-solutions.com/trust/',
  ]);
});

test('reporting API array and keyword URIs', () => {
  const lines = summarizeCspReports([
    {
      type: 'csp-violation',
      body: {
        effectiveDirective: 'script-src',
        disposition: 'enforce',
        blockedURL: 'inline',
        documentURL: 'https://cybercon-solutions.com/',
      },
    },
  ]);
  assert.deepEqual(lines, [
    'script-src enforce blocked=inline document=https://cybercon-solutions.com/',
  ]);
});

test('unrecognized bodies produce no log line', () => {
  assert.deepEqual(summarizeCspReports(null), []);
  assert.deepEqual(summarizeCspReports({ ok: true }), []);
});
