# Security test results

## Phase 3 — HTTP security headers and CSP

Date: 2026-12-08 (America/New_York)

Commands:

```
npm run build
npm run test:headers
node scripts/ci-smoke-checks.mjs
```

`npm run test:headers` is `node --experimental-strip-types --test scripts/security-headers.test.ts`. The route tests boot the built Worker with `wrangler`'s `unstable_dev` (local Miniflare) against `dist/server/wrangler.json`.

Result: 10 tests, 10 passed, 0 failed. Smoke checks passed, including the report-only policy check and the generated `_headers` block.

What the Worker requests showed:

| Request | Status | Notes |
| --- | --- | --- |
| `/` | 200 `text/html` | Report-only CSP, script hashes, no `unsafe-inline` on `script-src`, no CORP |
| `/blog/email-security-spf-dkim-dmarc/` | 200 `text/html` | Same baseline, hashes present |
| `/services/managed-it/` | 200 `text/html` | Same baseline, hashes present |
| `/api/health/` | 200 `application/json` | `{ ok, time }`, `Cross-Origin-Resource-Policy: same-origin` |
| `/client/`, `/client/callback/`, `/client/logout/` | 503 | Auth0 unset, fail closed, `Cache-Control: no-store`, CORP |
| `/privacy.html` | 301 → `/privacy/` | Asset redirect, same baseline headers |
| `/this-page-does-not-exist-phase3/` | 404 `text/html` | Hashes on the error page |
| `/robots.txt` | 200 `text/plain` | Body still contains `User-agent: *` |
| `/sitemap.xml` | 200 XML | Body is a sitemap index or urlset, not HTML |
| `POST /api/csp-report/` | 204 | Query strings stripped before the log line (unit-tested) |
| `POST` 11 KB to `/api/csp-report/` | 413 | Over the 10 KB cap |
| `GET /api/csp-report/` | 405 | |
| `GET /` with `Sec-GPC: 1` | 200 | `cybercon_gpc` cookie and `Cache-Control: no-store` |

The local Worker is HTTP, so those responses omit HSTS. A direct `finalizeWorkerResponse` call with an `https:` request sets `Strict-Transport-Security: max-age=31536000` and does not set `includeSubDomains` or `preload`. `ENFORCE_CSP` is false, so the policy header is `Content-Security-Policy-Report-Only` only.

Auth0: `src/lib/auth0.ts` builds a top-level `/authorize` redirect. There is no `loginWithPopup`. COOP is `same-origin`.
