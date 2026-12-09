# Handoff

## Phase 3 done in this branch

Response headers come from `src/lib/security-headers.ts`.

- The Cloudflare handler calls `finalizeWorkerResponse` for static HTML, asset fallbacks, SSR, and the MTA-STS shortcut. `astro dev` calls the same function from middleware.
- `public/_headers` has a generated block for `*.html` paths the asset router serves without the Worker. `scripts/security-headers.test.ts` fails if that block drifts from the module.
- CSP is report-only. `ENFORCE_CSP` in `src/lib/security-headers.ts` is `false`. Do not set it to `true` in a drive-by change.
- COOP is `same-origin`. Auth0 login is a full-page redirect (`buildAuthorizeUrl`). `loginWithPopup` is not used, so `same-origin-allow-popups` is not required.
- `Cross-Origin-Embedder-Policy` is not set.
- `Cross-Origin-Resource-Policy: same-origin` is limited to `/api` and the client portal.
- HSTS is `max-age=31536000` on HTTPS only.

Browser allowlist: `docs/security/SECURITY-ASSESSMENT.md`. `cdnjs.cloudflare.com` and Calendly frames were in the old policy and are not in the page source, so they were dropped. Server-side hosts (Web3Forms, Gemini, Attio, HIBP, Cloudflare DNS, OpenAI, Anthropic) are not in `connect-src`.

`strict-dynamic` is not set. Turnstile, gtag, and Apollo assign `script.src` after consent, and that path was not tested with `strict-dynamic`.

Permissions-Policy denies camera, microphone, geolocation, payment, USB, and the other unused sensors. It does not deny `autoplay` (`Hero.astro` calls `video.play()`) or `clipboard-write` (`EmailAuthCheck.astro` copies a result).

Cache API rate limits still store integer counters at synthetic hosts. They do not store portal HTML, authenticated API bodies, or cookie-bearing responses. Those responses get `Cache-Control: no-store` and `Cloudflare-CDN-Cache-Control: no-store`.

## Manual actions

1. Deploy to preview, browse every key flow for 1–2 weeks, review CSP reports, then approve enforcing mode.
2. Raise HSTS to `includeSubDomains` only after confirming every subdomain serves HTTPS, including `mta-sts.cybercon-solutions.com`. Do not add `preload` in the same step.
3. After enforcing mode is approved, set `ENFORCE_CSP` to `true` and regenerate the `_headers` block so the two stay identical (`npm run test:headers` checks that).

CSP reports: `POST /api/csp-report/`. Each log line is `[csp-report]` plus directive, blocked URL, and document URL, with search and hash removed. The route allows 120 reports per IP per UTC day and 5,000 globally, then returns 429.

## Not done here

- No production deploy.
- Zaraz is still not in the repository. If Cloudflare injects `/cdn-cgi/zaraz/s.js`, report-only will show it. Add that host only after the reports confirm it, and before enforcing mode.
- `/home/` is listed as a 301 in `public/_redirects`, and this path runs the Worker first. In the local Worker runtime it is served as the homepage (200). Legacy `*.html` URLs still 301, because they stay on the asset router. Confirm the live `/home/` response before treating that as a new defect.
