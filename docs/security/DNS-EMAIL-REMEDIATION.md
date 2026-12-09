# DNS and email remediation

No DNS record was changed from this repository. Current values are the Cloudflare dashboard listing in `docs/security/evidence/dns-zone-export.txt` (18 of 18 records). A name that is not in that file is **not in export**.

`mailboxes.md` is not in the repository. Report mailboxes (`dmarc@`, `tlsrpt@`) are not confirmed. Do not publish a `rua` address until that file, or the owner, confirms the mailbox exists.

Lookup counts below use a public DNS-over-HTTPS query to `https://cloudflare-dns.com/dns-query` on 8 Dec 2026, about 9:40 PM ET. Those queries read Proton’s and MailerSend’s zones, not this zone’s missing names.

## 1. SPF (apex)

**Current record (export, DNS only, TTL Auto)**

`v=spf1 include:_spf.protonmail.ch include:spf.mailersend.net mx ~all`

**Live lookup, 9 Dec 2026 (dns.google)**

`v=spf1 include:_spf.protonmail.ch include:_spf.mailersend.net mx ~all`

`_spf.mailersend.net` resolves to `v=spf1 ip4:212.11.79.0/24 ~all`. Public DNS does not return the export's `spf.mailersend.net` (no underscore), so the permerror described below is not the live failure mode. The include is a real MailerSend range.

**Code audit, 9 Dec 2026**

This repository, `.env.example`, and GitHub Actions have no MailerSend SDK, env var, webhook, or sender. Lead delivery in code is Attio, with optional Web3Forms. `SITE_CHECK_WEBHOOK_URL` can point at n8n; that URL is a Worker secret and is not in the repo, so n8n and Clay flows were not audited. Do not delete the MailerSend include until the owner confirms those flows do not send as `@cybercon-solutions.com`.

**Proposed record (DNS only)**

`v=spf1 include:_spf.protonmail.ch ~all`

**Why**

Keep `~all`. DMARC at the apex is already `p=reject`. Changing the SPF tail to `-all` does not add a useful check for receivers that enforce DMARC, and it can reject a forwarded message before DMARC is evaluated.

`include:spf.mailersend.net` is in the export. The repository has no MailerSend sender (see the 9 Dec 2026 audit above). A public lookup of `spf.mailersend.net` TXT returned NXDOMAIN (status 3) on 8 Dec 2026. Live DNS on 9 Dec 2026 uses `_spf.mailersend.net` instead, so this permerror is the export's failure mode, not the current public record. RFC 7208 treats that name error as a permanent error, so evaluation stops and never reaches `mx` or `~all`. Proton’s own sending IPs still match the first include and can pass. Any later sender does not. Remove the MailerSend include after the owner confirms MailerSend is unused. If it is still used, the live include name is `_spf.mailersend.net` (`v=spf1 ip4:212.11.79.0/24 ~all`), not `spf.mailersend.net`. Do not put that on the apex while Resend is the `send` subdomain.

`mx` asks receivers to treat the apex MX hosts as authorized senders. Proton sends through `include:_spf.protonmail.ch`, which is a list of `ip4` ranges plus one nested include. The export does not show mail submitted from `mail.protonmail.ch` or `mailsec.protonmail.ch` themselves. Drop `mx`.

Resend stays off this record. Its envelope host is `send.cybercon-solutions.com`, which already has its own SPF and MX in the export.

**Lookup count (limit 10)**

Mechanisms that count: `include`, `a`, `mx`, `ptr`, `exists`, and `redirect`. `ip4`, `ip6`, `all`, and `~all` do not count.

| Record | Lookups |
| --- | --- |
| Current, if the dead include did not abort the check | 1 `include:_spf.protonmail.ch` + 1 nested `include:_spf2.protonmail.ch` + 1 `include:spf.mailersend.net` + 1 `mx` + 2 address lookups (one per MX host) = **6** |
| Current, as published | The MailerSend name error aborts the check. The `mx` term is not evaluated. The check is a permanent error for any sender that is not in Proton’s first include. |
| Proposed | 1 `include:_spf.protonmail.ch` + 1 nested `include:_spf2.protonmail.ch` = **2** |

`_spf.protonmail.ch` on that date: `v=spf1 ip4:185.70.40.0/24 ip4:185.70.41.0/24 ip4:185.70.43.0/24 ip4:79.135.106.0/24 ip4:79.135.107.0/24 ip4:109.224.244.0/24 include:_spf2.protonmail.ch ~all`. `_spf2.protonmail.ch` is `ip4` only.

**Validate**

```sh
dig +short TXT cybercon-solutions.com
dig +short TXT _spf.protonmail.ch
dig +short TXT _spf2.protonmail.ch
```

Confirm one apex `v=spf1` string, no `spf.mailersend.net`, no `mx`, tail `~all`. Then run the mail testers in the validation section.

**Roll back**

Replace the apex TXT with the current string above. One TXT only. Two `v=spf1` records are a permanent error.

## 2. DMARC

**Current record (export, DNS only, TTL Auto)**

Name `_dmarc.cybercon-solutions.com`

`v=DMARC1; p=reject`

**Proposed record**

`v=DMARC1; p=reject`

Do not add `rua` yet. `mailboxes.md` is not in the repository, so `dmarc@cybercon-solutions.com` is not confirmed. After the owner confirms that mailbox, the record can become:

`v=DMARC1; p=reject; rua=mailto:dmarc@cybercon-solutions.com`

Do not add `pct`. It was removed in the 2026 DMARCbis RFCs. `sp`, `adkim`, and `aspf` already default to reject / relaxed / relaxed. Omit them.

A free or low-cost DMARC report processor (a mailbox that parses aggregate XML, or a no-cost digest) is an owner decision. A paid processor needs a separate approval. This change does not sign up for one.

**Validate**

```sh
dig +short TXT _dmarc.cybercon-solutions.com
```

Expect a single `v=DMARC1` and `p=reject`. No `pct`.

**Roll back**

Publish the current string again. It is the same as the proposed record until a mailbox is confirmed.

## 3. Proton DKIM

**Current records (export, DNS only, TTL Auto). Preserve all three.**

| Name | Type | Target |
| --- | --- | --- |
| `protonmail._domainkey.cybercon-solutions.com` | CNAME | `protonmail.domainkey.dw3xutsvub66cfm5hhfjccjqwruakmjmxjv3gw6vnut5os7646vyq.domains.proton.ch` |
| `protonmail2._domainkey.cybercon-solutions.com` | CNAME | `protonmail2.domainkey.dw3xutsvub66cfm5hhfjccjqwruakmjmxjv3gw6vnut5os7646vyq.domains.proton.ch` |
| `protonmail3._domainkey.cybercon-solutions.com` | CNAME | `protonmail3.domainkey.dw3xutsvub66cfm5hhfjccjqwruakmjmxjv3gw6vnut5os7646vyq.domains.proton.ch` |

**Proposed record**

No change.

**Why**

These are the keys Proton signs with. Deleting one makes DKIM fail for that selector. With DMARC `p=reject`, a DKIM failure plus an SPF failure rejects the message.

**Validate**

```sh
dig +short CNAME protonmail._domainkey.cybercon-solutions.com
dig +short CNAME protonmail2._domainkey.cybercon-solutions.com
dig +short CNAME protonmail3._domainkey.cybercon-solutions.com
dig +short TXT protonmail._domainkey.cybercon-solutions.com
```

Each CNAME should match the table. The TXT follow should show a `v=DKIM1` key. Proton’s own checker can send a message to a DKIM test address.

**Roll back**

Not applicable while the records stay. If one is edited by mistake, restore the target from the table.

## 4. Resend (`send`)

**Current records (export). Preserve all of them.**

| Name | Type | Content |
| --- | --- | --- |
| `send.cybercon-solutions.com` | MX, priority 10, TTL 1 hr | `feedback-smtp.us-east-1.amazonses.com` |
| `send.cybercon-solutions.com` | TXT, TTL 1 hr | `v=spf1 include:amazonses.com ~all` |
| `resend._domainkey.cybercon-solutions.com` | TXT, TTL 1 hr | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDPyg…` (full value in the export) |

**Key length visible in the export**

The `p=` value starts with `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQ`. That header is a 1024-bit RSA public key. A 2048-bit key’s header starts with `MIIBIjAN`. The owner should open the Resend dashboard and see whether a longer key or a rotation is offered. This note does not claim that either is available.

**Proposed record**

No change until Resend shows a replacement key. If they issue one, add the new TXT, send a signed test, then remove the old TXT. Do not delete this TXT first.

**Validate**

```sh
dig +short MX send.cybercon-solutions.com
dig +short TXT send.cybercon-solutions.com
dig +short TXT resend._domainkey.cybercon-solutions.com
```

**Roll back**

Restore the three values from the export.

## 5. TLS-RPT

**Current record**

Not in export. `_smtp._tls` does not appear in the 18 records.

**Proposed record (DNS only), only after the mailbox exists**

Name `_smtp._tls.cybercon-solutions.com`

`v=TLSRPTv1; rua=mailto:tlsrpt@cybercon-solutions.com`

Do not publish this until `tlsrpt@cybercon-solutions.com` exists. `mailboxes.md` does not confirm it. Publish this TXT before the MTA-STS discovery TXT. Receivers send failure reports here while the policy is in `testing`.

The old deploy script described a different string (`mailto:info@cybercon-solutions.com` and `https://reports.proton.me/reports/smtptls`). That string is not in the export, and deploy no longer writes it.

**Validate**

```sh
dig +short TXT _smtp._tls.cybercon-solutions.com
```

Expect one `v=TLSRPTv1` and the mailto that was actually created.

**Roll back**

Delete that TXT. Reports stop. The MTA-STS policy can stay in `testing`.

## 6. MTA-STS discovery

**Current record**

Not in export. There is no `_mta-sts` TXT and no `_mta-sts` CNAME in the 18 records.

The export does have a proxied Worker route for `mta-sts.cybercon-solutions.com`. The Worker now serves the policy itself. `MTA_STS_MODE` unset or any value other than `enforce` is `testing`. The MX lines are `mail.protonmail.ch` and `mailsec.protonmail.ch`, the same hosts as the apex MX records (priorities 10 and 20). Priorities are not written in the policy file. No difference to flag.

**Proposed record (DNS only)**

Name `_mta-sts.cybercon-solutions.com`

`v=STSv1; id=2026120801`

Use a new `id` on every policy change. The form is `YYYYMMDD` plus a two-digit counter. `2026120801` is the first id for 8 Dec 2026. Do not reuse it when switching to `enforce`.

**Rollout**

1. Confirm the TLS-RPT mailbox and publish section 5.
2. Confirm `https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt` returns HTTP 200, `Content-Type: text/plain; charset=utf-8`, `Cache-Control: max-age=300`, and a body whose `mode` is `testing` and whose `mx` lines match the apex MX hosts. No redirect.
3. Publish the `_mta-sts` TXT above.
4. Read TLS-RPT reports for about two weeks. Leave `MTA_STS_MODE` unset or set it to `testing` on the Worker.
5. When those reports are clean, set the Worker text var `MTA_STS_MODE` to `enforce` and, on the same day, publish a new id (for example `2026122201`). Enforce mode sets `max_age` to 1209600 (14 days). Raising `max_age` is safe only after the testing reports are clean, because receivers will cache a bad policy for that long unless the id changes.

Do not publish the TXT before the policy URL answers. Do not point `_mta-sts` at `_mta-sts.protonmail.ch`. That CNAME is not in the export, and the Worker no longer copies Proton’s file.

**Validate**

```sh
dig +short TXT _mta-sts.cybercon-solutions.com
curl -sI https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt
curl -s https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt
curl -sI https://mta-sts.cybercon-solutions.com/
```

The policy response is 200 with no `Location` header. Any other path on that host is 404.

**Roll back**

Delete the `_mta-sts` TXT. Set `MTA_STS_MODE` back to `testing` or remove the var. Receivers that already cached an `enforce` policy keep it until `max_age` expires or they see a new id. To expire a bad enforce policy, publish a new id whose policy is `testing` with `max_age: 86400`, wait, then delete the TXT.

## 7. CAA

**Current record**

Not in export.

**Priority**

Low. The zone uses Cloudflare Universal SSL (proxied Worker names in the export). Cloudflare’s CAA documentation says that if any CAA record exists, Cloudflare adds issue records for the CAs it uses, and those automatic records may not show in the dashboard. A hand-written CAA set therefore adds limited protection here.

**Proposed records, only if the owner still wants CAA**

Confirm the CA list against Cloudflare’s current “Add CAA records” page before publishing. The page fetched on 8 Dec 2026 listed these and said the list is not exhaustive:

| Tag | Value |
| --- | --- |
| `issue` | `pki.goog; cansignhttpexchanges=yes` |
| `issuewild` | `pki.goog; cansignhttpexchanges=yes` |
| `issue` | `letsencrypt.org` |
| `issuewild` | `letsencrypt.org` |
| `issue` | `ssl.com` |
| `issuewild` | `ssl.com` |
| `issue` | `sectigo.com` |
| `issuewild` | `sectigo.com` |

Add an `iodef` mailto only after a mailbox is confirmed. Do not invent one.

Missing a CA that Cloudflare still uses will block certificate issuance. That is the rollback risk.

**Validate**

```sh
dig +short CAA cybercon-solutions.com
```

**Roll back**

Delete every CAA record on the apex. Universal SSL issuance returns to Cloudflare’s default with no CAA constraint.

## 8. DNSSEC

**DS in the export**

Not in export. The dashboard paste has no DS row.

**Public DNS-over-HTTPS check (8 Dec 2026, about 9:40 PM ET)**

`https://cloudflare-dns.com/dns-query?name=cybercon-solutions.com&type=DS` returned status 0 and this answer:

`2371 13 2 78d4b8a998a8409ea16a2d2118a004d4716b75a887cebbd8ed98d87b0a7a52d5`

The same resolver returned two DNSKEY answers for the name, with the authenticated-data bit set. A DS record is published, and a validating resolver accepted the zone. Do not enable DNSSEC again. Do not disable it from this work.

**Enable steps, if it is ever off**

1. In the Cloudflare dashboard, open the zone, then DNS, then Settings, and turn DNSSEC on.
2. Copy the DS record Cloudflare shows (key tag, algorithm, digest type, digest).
3. At the registrar, add that DS on `cybercon-solutions.com`. Do not add a second DS unless Cloudflare shows two.
4. Wait for the parent to publish it. Check with the `dig` command below and with DNSViz.
5. Leave it on. Turning it off requires removing the registrar DS first, then disabling it at Cloudflare, or resolvers will fail the zone.

**Validate**

```sh
dig +short DS cybercon-solutions.com
dig +dnssec DNSKEY cybercon-solutions.com
```

**Roll back**

Not proposed. Disabling a working DS makes lookups fail until caches expire.

## 9. Hygiene

Each line is **remove after owner confirms**. Nothing here was deleted.

| Record in the export | Why it looks stale |
| --- | --- |
| MX `www` → `mail.protonmail.ch` priority 10 | The website name should not receive mail. The apex already has the same MX. |
| MX `www` → `mailsec.protonmail.ch` priority 20 | Same as above. |
| TXT `www` `protonmail-verification=9892694601f5a57b6d581380b877b0ad16633f18` | Same token as the apex TXT. Proton verification belongs on the mail domain, which is the apex. |
| Apex SPF `include:spf.mailersend.net` | Covered in section 1. The target name does not exist. Remove only with the SPF edit, after MailerSend is confirmed unused. |
| Apex TXT `google-site-verification=vyzePU4ppCNw4rVjO4aBNYbgBQNgplhcChDhkaf9hmQ` | Keep if Google Search Console still uses it. Remove after the owner confirms it is unused. |

No CNAME in the export points at a deprovisioned service. The three `protonmail*._domainkey` CNAMEs stay (section 3). The proxied `AAAA` `www` `100::` record is Cloudflare’s IPv6 placeholder for a proxied name, not a mail record. The two Worker routes (`@` and `mta-sts`) stay.

## Validation

Run these after each dashboard edit. `+short` hides the extra sections.

```sh
dig +short TXT cybercon-solutions.com
dig +short TXT _dmarc.cybercon-solutions.com
dig +short TXT _smtp._tls.cybercon-solutions.com
dig +short TXT _mta-sts.cybercon-solutions.com
dig +short MX cybercon-solutions.com
dig +short MX www.cybercon-solutions.com
dig +short MX send.cybercon-solutions.com
dig +short TXT send.cybercon-solutions.com
dig +short TXT resend._domainkey.cybercon-solutions.com
dig +short CNAME protonmail._domainkey.cybercon-solutions.com
dig +short CNAME protonmail2._domainkey.cybercon-solutions.com
dig +short CNAME protonmail3._domainkey.cybercon-solutions.com
dig +short DS cybercon-solutions.com
dig +short CAA cybercon-solutions.com
curl -sI https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt
curl -s https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt
```

External checkers, after the records are published:

- Internet.nl mail test: `https://internet.nl/mail/cybercon-solutions.com/`
- MXToolbox: SPF, DMARC, DKIM, MTA-STS, and DNSSEC lookups for `cybercon-solutions.com`
- DNSViz: `https://dnsviz.net/d/cybercon-solutions.com/dnssec/` for the DS chain

Internet.nl will report MTA-STS and TLS-RPT as missing until sections 5 and 6 are published. That is the current export, not a failed edit.
