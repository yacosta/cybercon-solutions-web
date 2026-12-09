# Third-party inventory

Date: 2026-12-08

This is the browser inventory the Content Security Policy is built from. Server-side Worker fetches are listed so they are not copied into `connect-src` by mistake. `src/lib/security-headers.ts` exports `CSP_SOURCES`. `scripts/security-headers.test.ts` fails if the table below and that export disagree.

## Browser CSP sources

| source | directives | why |
| --- | --- | --- |
| `https://challenges.cloudflare.com` | script-src, frame-src, connect-src | Cloudflare Turnstile. Forms and chat load turnstile/v0/api.js, the widget frames the challenge, and the browser posts the challenge to this host. |
| `https://www.googletagmanager.com` | script-src, connect-src | Google tag (gtag.js), loaded only after analytics consent in Analytics.astro. |
| `https://www.google-analytics.com` | script-src, connect-src | Google Analytics script and collect beacons used by the consented gtag loader. |
| `https://region1.google-analytics.com` | connect-src | Regional Google Analytics collect endpoint used by gtag. |
| `https://assets.apollo.io` | script-src | Apollo.io website tracker, loaded only after marketing consent in ApolloTracker.astro. |
| `https://d-code.liadm.com` | script-src | LiveIntent script. Apollo loads it when Apollo’s can_track endpoint allows person matching (see privacy.ts). |
| `https://*.apollo.io` | connect-src | Apollo tracker API hosts. The site script does not pin a single Apollo API hostname. |
| `https://aplo-evnt.com` | connect-src | Apollo event ingestion. privacy.ts records that tracker events go to this host. |

Schemes that are not third-party hosts:

- `img-src` allows `https:` because GA, Apollo, and LiveIntent pixels are not a fixed host list.
- `font-src` is `'self'` plus `data:`. Inter, Sora, and IBM Plex Mono are files this site hosts.
- `style-src` keeps `'unsafe-inline'` because Astro inlines stylesheets and a few elements use style attributes.
- `script-src` does not use `'unsafe-inline'`, `'unsafe-eval'`, or `'strict-dynamic'`. Inline scripts are hashed per HTML document. `strict-dynamic` was not added: Turnstile, gtag, and Apollo inject scripts by assigning `script.src`, and that combination was not tested under `strict-dynamic`.

## Checked and left out

| host | why it is not in the policy |
| --- | --- |
| Auth0 tenant | Login is a top-level redirect from `buildAuthorizeUrl`. No `loginWithPopup`, no Auth0 iframe, no form POST to the tenant. COOP is `same-origin`. `form-action` is `'self'`. |
| `https://api.web3forms.com` | Worker-side lead delivery only. |
| `https://generativelanguage.googleapis.com` | Worker-side Gemini calls only. |
| `https://api.attio.com` | Worker-side CRM only. |
| `https://haveibeenpwned.com` | Worker-side breach lookup only. |
| `https://cloudflare-dns.com` | Worker-side DNS resolver only. |
| `https://api.openai.com`, `https://api.anthropic.com` | Worker-side model calls only. |
| `https://mta-sts.protonmail.ch` | Worker-side MTA-STS policy fetch only. |
| `https://cdnjs.cloudflare.com` | Present in the previous report-only policy. No reference in `src/` or `public/`. |
| `https://calendly.com` | Attribution tracking reads outbound link hrefs. No Calendly iframe. |
| Zaraz `/cdn-cgi/zaraz/s.js` | Not embedded by this repository. A Cloudflare-injected loader would show up in report-only and has to be reviewed before enforcing mode. |

## Features the Permissions-Policy does not disable

- `autoplay`: `Hero.astro` calls `video.play()`.
- `clipboard-write`: `EmailAuthCheck.astro` calls `navigator.clipboard.writeText`.

Camera, microphone, geolocation, payment, USB, and the other unused sensors in `PERMISSIONS_POLICY` are denied.

## Cache API

Rate-limit modules store an integer counter at a synthetic `https://…-rate.internal/` URL. They do not store authenticated responses, portal HTML, or any response that sets a cookie. `finalizeWorkerResponse` sets `Cache-Control: no-store` and `Cloudflare-CDN-Cache-Control: no-store` on the client portal, auth routes under `/client`, `/api/health/detail`, `/api/csp-report`, and any response that sets a cookie. It does not set a cache-everything directive.
