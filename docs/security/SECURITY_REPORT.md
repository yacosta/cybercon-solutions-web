# Security assessment and remediation

Date: 2026-12-07

Header max-age and the CSP allowlist in the sections below describe this report's date. The current policy is `src/lib/security-headers.ts` (HSTS `max-age=31536000`, report-only CSP with script hashes). See `docs/security/HANDOFF.md`.  
Target: `cybercon-solutions-web` (Astro on Cloudflare Workers)  
Scope: application code, dependency lockfile, and HTTP controls the Worker sets.  
Production was not deployed. Merging this branch to `main` would deploy it; that waits on approval of this report.

The file `cybercon-solutions-security-hardening-cursor-prompt.md` was not in the repository, Google Drive, or GitHub. The eight phases below are the hardening program that matches the request: assess the live code, fix what can be fixed locally, verify, and list the infrastructure changes that need authorization.

## Phase 1 — Threat model

Public marketing site with lead forms, three visitor tools (site check, breach check, email DNS), a chat assistant, a consent log, and an Auth0 client area that fails closed when Auth0 is unset.

| Asset | Sensitivity | Trust boundary |
| --- | --- | --- |
| Form and chat content, work emails | Confidential (CRM) | Browser → Worker → Attio / Web3Forms |
| `HEALTH_DETAIL_TOKEN`, API keys, `SESSION_SECRET` | Restricted | Worker secrets only |
| Consent events | Internal | Hashed visitor id, no IP stored |
| Client-area session | Confidential | HttpOnly cookie, Auth0 authorization code |
| Public pages and DNS/HIBP lookups | Public | Visitor-supplied host or email |

Actors: anonymous visitors, cross-site pages, dependency supply chain, and operators with dashboard access. No payment data and no file upload surface.

## Phase 2 — OWASP review

| ID | Category | Severity | Result |
| --- | --- | --- | --- |
| A01 | Broken access control | Low, fixed | Markdown negotiation now skips `/client` and `/es/client` so a future twin cannot bypass Auth0. Client routes still return 503 without Auth0. |
| A02 | Cryptographic failures | Medium, fixed | Health-detail bearer and Auth0 `state` use a fixed-length SHA-256 compare. Auth0 login now sends PKCE S256. |
| A03 | Injection | Medium, fixed | Header search escaped HTML before `innerHTML`. Lead subjects strip CR/LF. Chat reply text stays `textContent`. Chat links allow only same-site paths and `tel:+`. |
| A04 | Insecure design | Medium, fixed | State-changing POSTs reject `Sec-Fetch-Site: cross-site`. JSON bodies are capped. |
| A05 | Security misconfiguration | Medium, partial | Worker sets `nosniff`, `DENY` framing, Referrer-Policy, Permissions-Policy, COOP, and HSTS on HTTPS (`max-age=15552000`). CSP stays report-only. See authorization list. |
| A06 | Vulnerable components | High, fixed | `npm audit` was 4 high and 2 moderate (Astro XSS advisory through 7.4.6, `ws` DoS via Wrangler/Miniflare, `fast-xml-parser`). Lockfile now resolves `astro@7.4.14` and `wrangler@4.171.1`. `npm audit` reports 0 vulnerabilities. |
| A07 | Identification and authentication | Medium, fixed | PKCE added. Session cookie remains HttpOnly, Secure on HTTPS, SameSite=Lax, 8 hours. Auth0 host must be a public hostname. |
| A08 | Integrity | Low | No unsigned remote scripts beyond the existing consent-gated analytics and Turnstile list. |
| A09 | Logging | Medium, fixed | Lead, site-check, breach, email-DNS, and chat console logs redact the email and omit the client IP. Gemini errors are scrubbed. |
| A10 | SSRF | Medium, fixed | Visitor hosts reject IP literals and `.local` / `.internal` / `.localhost`. Site-check follows HTTPS redirects only to that host or its `www` label and reads at most 8 KB. MTA-STS policy reads are capped. Webhook URLs must be `https` with a public host and no userinfo. |

Reviewed with no issue found: public `GET /api/health` still returns only `{ ok, time }`. Production lead delivery still returns 503 when neither Attio nor Web3Forms is configured. Consent storage still hashes the visitor id and does not store IP, name, or email.

## Phase 3 — Dependencies

`npm audit fix` updated the lockfile inside existing semver ranges. No direct dependency range in `package.json` changed. Post-fix audit: 0 vulnerabilities.

## Phase 4 — Secrets

Source scan found no committed API keys, private keys, or live tokens. `.gitignore` now also ignores `.dev.vars`, `.dev.vars.*`, `*.pem`, and `*.key`. `.env` was already ignored. Git history was not rewritten. Gemini calls no longer put `GEMINI_API_KEY` in the request URL (`x-goog-api-key` instead).

## Phase 5 — Authentication

`/client/login` stores a random `state` and a PKCE verifier in HttpOnly, SameSite=Lax cookies (10 minutes) and sends `code_challenge_method=S256`. The callback deletes both cookies and rejects a missing or mismatched state or verifier before the token exchange. Session JWTs stay HS256 via `jose`.

This is a behavior change for the Auth0 application. Regular Web Applications accept PKCE with a client secret. Confirm one login after deploy.

## Phase 6 — Input validation

Assessment and contact fields are length-capped. A message over 4,000 characters is rejected. Company and name cannot inject a second line into the email subject. Site check, breach check, email DNS, chat, and consent share the same JSON size cap and cross-site rejection. A missing `Origin` is still allowed so non-browser clients and curl keep working.

## Phase 7 — Infrastructure controls in code

HTTPS responses from the Worker now send `Strict-Transport-Security: max-age=15552000` without `includeSubDomains` and without `preload`. Permissions-Policy also disables payment, USB, and interest-cohort. `X-Permitted-Cross-Domain-Policies: none` is set. CSP remains `Content-Security-Policy-Report-Only` with the existing allowlist, including `unsafe-inline`, because enforcing it without a production violation sample can break Zaraz or a third-party tag that is not in the list.

## Phase 8 — What shipped, what was verified, what needs you

### Fixed in this branch

- Timing-safe bearer check. `?token=` on `/api/health/detail` is ignored.
- PKCE on the Auth0 code flow.
- Cross-site POST rejection and body size limits on public APIs.
- Bounded fields and single-line subjects on leads.
- Public success responses no longer include the CRM sink name (`via`) or the chat model provider.
- Hostname allowlist, redirect pinning, and capped reads for site check and MTA-STS.
- HTTPS-only webhook URLs.
- Gemini key moved to a header.
- Redacted operational logs.
- Header search escapes HTML, keeps result links on this origin, and no longer widens the page. The assessment button hides while search is open and returns when search closes. Injected result text uses `:global` styles so it stays light on the dark panel.
- Dependency lockfile cleared of the current `npm audit` findings.

### Verified locally

- Helper checks: secret compare, hostname rejection, webhook URL rules, cross-site detection, subject newline stripping.
- `GET /api/health/` → 200 `{ ok, time }` with nosniff, `X-Frame-Options: DENY`, Referrer-Policy, and report-only CSP. No HSTS on local HTTP, which is correct.
- `GET /api/health/detail/` and `?token=` → 404 while the token is unset.
- `GET /client/` and `GET /es/client/` → 503.
- Cross-site assessment POST → 403. Valid assessment and contact POSTs → `{ ok: true }` with the email redacted in the dev log and a newline in the company collapsed. Oversized body → 413. IP-literal site check → 400. `example.com` site check → 200, grade C, email logged as `***@example.com`.
- Browser: homepage, Spanish homepage, contact form success (“Thanks — we got your message.”), and header search with `<img src=x onerror=alert(1)>` produced no dialog. At 1280px, `scrollWidth` stayed 1280 with search open. Contact stayed fully visible. The assessment button hides only while search is open.

Pagefind is not available on `astro dev`, so the search panel correctly says search is unavailable. The escape path is in the served page source.

### Needs your authorization before production

1. **Do not merge to `main` until you accept this report.** `.github/workflows/deploy.yml` deploys that branch to the `cybercon-solutions-web` Worker.
2. **Health monitors** that call `/api/health/detail?token=` must switch to `Authorization: Bearer`. Query tokens are no longer accepted.
3. **Auth0 login smoke test** after deploy: one successful login and logout. PKCE is new.
4. **HSTS `includeSubDomains` and preload** are not set. They need a review of every hostname, including `mta-sts.cybercon-solutions.com`, before they are safe.
5. **Enforcing CSP** stays deferred. The report-only policy is unchanged. Turn it on only after a live violation sample shows every real script, frame, and connect origin.
6. **Edge rate limits.** Cache API caps are best-effort. A Cloudflare WAF rate limit on `/api/chat`, `/api/site-check`, `/api/breach-check`, `/api/email-auth`, `/api/assessment`, and `/api/contact` is still the hard stop.
7. **Chat Turnstile** is still optional until the third user message, so the launcher stays usable. Tightening that changes lead flow and was left as a product choice.
8. **Workers traces** are not enabled. Turning them on is an observability and cost change, not required for these fixes.

### Residual risk accepted

- CSP `unsafe-inline` remains in the report-only policy because pages use inline scripts. A nonce policy would need a Worker HTML rewrite.
- Cache-based rate limits can be evaded by many IPs. That is why item 6 is an edge control.
- Site check still fetches the public homepage the visitor names. That is the feature. Private addresses and off-host redirects are refused. Production also has `global_fetch_strictly_public`.
- Chat can still be prompt-injected. Replies are plain text, links are allowlisted, and the model is not given secrets.
