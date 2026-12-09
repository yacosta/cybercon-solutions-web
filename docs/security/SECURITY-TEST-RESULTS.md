# Security test results

## Phase 8 — MTA-STS policy

Ran 8 Dec 2026, 9:35 PM ET, on this branch.

Command: `npm run test:mta-sts` (`node --experimental-strip-types --test scripts/mta-sts-policy.test.ts`)

Result: 4 passed, 0 failed.

| Check | Result |
| --- | --- |
| Policy path returns HTTP 200 | Pass |
| `Content-Type: text/plain; charset=utf-8` | Pass |
| `Cache-Control: max-age=300` | Pass |
| No `Location` header on the policy response | Pass |
| Body is CRLF, `mode: testing`, both Proton MX hosts, `max_age: 86400` when the mode is unset | Pass |
| `enforce` (including surrounding spaces) uses `max_age: 1209600` | Pass |
| Any other mode string stays `testing` | Pass |
| `/`, `/client/`, `/.well-known/security.txt`, and a longer path under the policy name return 404 with no `Location` | Pass |

DNS was not changed. The DS lookup in `docs/security/DNS-EMAIL-REMEDIATION.md` is a read of the public resolver, not a zone edit.

`node --check` on `scripts/ensure-mta-sts.mjs` and `scripts/vite-gpc-cookie.mjs` exited 0.
