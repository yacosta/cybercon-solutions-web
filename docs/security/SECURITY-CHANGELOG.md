# Security changelog

## 2026-12-08 — Phase 3, HTTP headers and CSP

- One policy module, `src/lib/security-headers.ts`, applied from the Cloudflare handler (including prerendered HTML returned before middleware) and from `astro dev`.
- Legacy `*.html` responses, which stay on the asset router so `_redirects` can 301 them, get the same baseline from a generated block in `public/_headers`.
- HSTS is `max-age=31536000` on HTTPS responses. No `includeSubDomains`. No `preload`.
- CSP stays report-only (`ENFORCE_CSP = false`). Inline scripts are hashed per HTML document. No `unsafe-inline` on `script-src`, no `unsafe-eval`, no `strict-dynamic`.
- `POST /api/csp-report/` accepts report-uri and Reporting API bodies, rejects bodies over 10 KB, rate-limits, and logs a query-stripped summary.
- `Cache-Control: no-store` on the client portal, `/api/health/detail`, `/api/csp-report/`, and any response that sets a cookie.
- `Cross-Origin-Resource-Policy: same-origin` on `/api` and `/client` only.

## 2026-12-08 — Phase 2, secrets and supply chain

- `.gitignore` ignores every `.env*` file except `.env.example`. CI smoke checks that.
- `npm run sbom` writes `docs/security/sbom.cdx.json`.
