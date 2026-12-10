# Handoff

## Phase 8 — what the owner does

Nothing in DNS was changed. The next deploy will not write `_mta-sts` or TLS-RPT. It can still attach `mta-sts.cybercon-solutions.com` if that custom domain is missing. The export already shows a Worker route for that name.

### Worker

Leave `MTA_STS_MODE` unset, or set the Worker text var to `testing`, until TLS-RPT reports are clean. `enforce` raises `max_age` to 14 days. Set it only in the same change as a new `_mta-sts` id. See the rollout in `docs/security/DNS-EMAIL-REMEDIATION.md`.

### DNS, in this order

1. Confirm whether `tlsrpt@cybercon-solutions.com` and `dmarc@cybercon-solutions.com` exist. `mailboxes.md` is not in the repo, so neither address was added to a record.
2. Publish TLS-RPT only after that mailbox exists.
3. Confirm the policy URL returns the testing body, then publish `_mta-sts` TXT `v=STSv1; id=2026120801`.
4. After about two weeks of clean reports, set `MTA_STS_MODE=enforce` and publish a new id the same day.
5. SPF: after confirming MailerSend is unused, replace the apex TXT with `v=spf1 include:_spf.protonmail.ch ~all`. Keep `~all`.
6. DMARC stays `v=DMARC1; p=reject` until a report mailbox is confirmed. Do not add `pct`.
7. Do not delete the three Proton DKIM CNAMEs or the Resend `send` records. Ask Resend whether a 2048-bit key or rotation is offered. The published key header is a 1024-bit RSA key. This note does not claim the dashboard offers an upgrade.
8. `www` MX and the `www` Proton verification TXT look unused. Remove them only after you confirm.
9. CAA is optional and low value on Universal SSL. Confirm Cloudflare’s current CA list before adding any.
10. DNSSEC is already validating. A public DS lookup returned `2371 13 2 78d4b8a998a8409ea16a2d2118a004d4716b75a887cebbd8ed98d87b0a7a52d5`. Do not toggle it.

Full current value, proposed value, validation command, and rollback for each item are in `docs/security/DNS-EMAIL-REMEDIATION.md`.

### Decisions needed

- Confirm MailerSend is unused before the SPF edit. A 9 Dec 2026 code audit found no MailerSend sender in this repo. Public DNS that day published `include:_spf.mailersend.net` (a real `ip4:212.11.79.0/24` range), not the export's dead `spf.mailersend.net` name. n8n/Clay were not in the repo, so they are still unconfirmed.
- Confirm the two report mailboxes before any `rua` is published.
- Choose a DMARC report reader later if you add `rua`. A paid service needs its own approval.
- CAA only if you still want it after reading Cloudflare’s current CA list.
