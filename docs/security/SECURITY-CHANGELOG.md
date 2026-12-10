# Security changelog

## Phase 2 — generator, CORP, CSP reports

9 Dec 2026.

- Removed `<meta name="generator">` from `BaseLayout`.
- `Cross-Origin-Resource-Policy: same-origin` is on the shared header list.
- Enforcing CSP stays enforced. Homepage HTML is an asset, so `report-uri /api/csp-report/; report-to csp` is on the hashed `Content-Security-Policy` line in `dist/client/_headers`. Cloudflare counts that whole line, including the header name. `https://www.calendly.com` is omitted from `frame-src` (`https://calendly.com` stays), and `https://www.google-analytics.com` is omitted from `script-src` because gtag loads from `googletagmanager.com`. Collect pixels and beacons still allow the analytics host. `POST /api/csp-report/` returns 204, rate-limits, and logs the directive plus origin and path only.
- MailerSend code audit is recorded in `docs/security/DNS-EMAIL-REMEDIATION.md`. No DNS record was changed.

## Phase 8 — MTA-STS Worker and DNS/email recommendations

8 Dec 2026.

- The MTA-STS host no longer fetches Proton’s policy file. `src/lib/mta-sts-policy.ts` builds the RFC 8461 body from `MTA_STS_MODE` (default `testing`). MX hosts are `mail.protonmail.ch` and `mailsec.protonmail.ch`, matching the apex MX rows in the zone export. Enforce mode uses `max_age` 1209600. The HTTP cache is `max-age=300`. Other paths on that host are 404. There is no redirect.
- `scripts/ensure-mta-sts.mjs` and the deploy workflow still attach the `mta-sts` custom domain if it is missing. They no longer create or update `_mta-sts` or `_smtp._tls`. Those records are manual and are described in `docs/security/DNS-EMAIL-REMEDIATION.md`.
- The dashboard paste of 18 records is stored at `docs/security/evidence/dns-zone-export.txt` so the remediation doc has one source. It was not in the repo before this phase.
- `mailboxes.md` is not in the repo. DMARC and TLS-RPT proposals do not add a `rua` mailbox until the owner confirms one.
