## Agent procedures

For multi-step work (clarify/assume, task discipline, research-before-build, verify-before-ship, present-day search, MCP-before-guessing, final gate), follow:

`.cursor/skills/agent-procedures/SKILL.md`

(Also enforced via `.cursor/rules/agent-procedures.mdc`.)

Cloud/unattended runs state assumptions and proceed; do not stall on clarifying questions. Keep that skill aligned with tools that actually exist in this environment.

## Web quality standards

For UI, SEO, Core Web Vitals (LCP), color contrast, cache lifetimes, accessibility, and marketing copy voice, follow the project skill:

`.cursor/skills/web-quality-standards/SKILL.md`

(Also enforced via `.cursor/rules/web-quality-standards.mdc`.)

When fixing a new Lighthouse/SEO/a11y/brand/copy-voice audit finding, update that skill in the same PR so the rule sticks for future agents.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Cursor Cloud specific instructions

- Node 22 is required (`.node-version`, `engines.node >=22.12`). Package manager is npm (`package-lock.json`).
- Copy `.env.example` to `.env` for local dev (`.env` is gitignored). All third-party keys (Turnstile, Web3Forms, Auth0) are optional locally — the app degrades gracefully without them.
- The dev server (`astro dev --background`, port 4321) serves everything needed to test the site: EN/ES homepages, `/privacy/`, `/api/health`, the assessment form, `#site-check`, `#breach-check`, and `#email-auth`.
- Breach check (`/api/breach-check`, Cybersecurity page): needs `HIBP_API_KEY` for live Have I Been Pwned lookups; sample reports work without it. Health: `"breachCheck": { "hibp": true }`.
- Email DNS check (`/api/email-auth`, Cybersecurity page `#email-auth`): public DMARC, SPF, DKIM, BIMI, MTA-STS, and TLS-RPT via Cloudflare DNS. No vendor key. DKIM “not found” means the selectors queried. Sample reports work without DNS. A follow-up (`intent: lead`) re-reads DNS and writes the CRM only after the email-DNS daily cap and the shared form cap both allow it. Health detail: `"emailAuth": { "resolver": "cloudflare-dns" }`.
- Chat assistant (`/api/chat`, sitewide widget on every page using `BaseLayout`): rotating EN/ES AI guides (**Sophia**, **Luci**, **Gabriella**, **Angel**) with headshots + in-widget language toggle; reuses `GEMINI_API_KEY` / OpenAI / Anthropic; without AI keys, FAQ keyword fallbacks still answer. Soft daily caps via `CHAT_IP_DAILY_LIMIT` / `CHAT_GLOBAL_DAILY_LIMIT`. Health: `"chat": { "aiProvider": "gemini" }`. Emails typed in chat upsert Attio when `ATTIO_API_KEY` is set.
- Assessment form (`/api/assessment`, core lead-capture flow) works with no keys in dev: when `TURNSTILE_SECRET_KEY` is unset the Turnstile widget/verification is skipped, and when neither Attio nor `WEB3FORMS_ACCESS_KEY` is configured the submission is logged to the dev server console (`[lead-delivery][dev] {...}`) and returns `{ok:true}` — but only in `astro dev` (DEV mode). In production, `src/lib/lead-delivery.ts` refuses silent success and returns 503 when no sink is configured; a real deployment needs Attio or Web3Forms + Turnstile. To see logs use `astro dev logs`. Contact form (`/api/contact/`) shares the same lead-delivery path and soft daily caps (`FORM_IP_DAILY_LIMIT` / `FORM_GLOBAL_DAILY_LIMIT`).
- Health checks: public `GET /api/health` is intentionally minimal (`{ ok, time }`, no secrets). Detailed dependency status (Attio, Turnstile, Auth0, AI providers, lead delivery) is at `GET /api/health/detail`, gated by `HEALTH_DETAIL_TOKEN` (`Authorization: Bearer <token>` only — query-string tokens are rejected). Comparison is timing-safe. Unset = 404.
- Attio CRM is the primary form sink (`src/lib/attio.ts`): when `ATTIO_API_KEY` is set, assessment submissions upsert a Person (match on email) + Company, attach a note, and optionally add the person to `ATTIO_PROSPECTS_LIST_ID`. Web3Forms is an optional email alert after Attio. Production readiness: `GET /api/health` → `"attio": true` (set the Secret on Worker `cybercon-solutions-web`, not in GitHub).
- There are no lint or test scripts. `astro check` is not wired up (it would prompt to install `@astrojs/check`, which is not a project dependency), so build is the main validation gate.
- `npm run build` runs `astro build` then Pagefind indexing into `dist/client/pagefind`; site search only works against a build, not the dev server.
- Cloudflare types: `npm run generate-types` (wrangler) writes the gitignored `worker-configuration.d.ts`. Deploy (`wrangler deploy`) requires Cloudflare OAuth and is not runnable in this environment.
- Styling: Tailwind CSS v4 is wired via the `@tailwindcss/vite` plugin (`astro.config.mjs` → `vite.plugins`) and imported in `src/styles/global.css`. Preflight (Tailwind's reset) is intentionally excluded — `global.css` imports only `tailwindcss/theme.css` + `tailwindcss/utilities.css` — because the site ships its own hand-authored reset/design and full Preflight would collapse heading sizes. Utilities live in `@layer utilities`, while the site's base/component CSS is unlayered, so unlayered site rules win over utility classes on the same element/property (e.g. a `bg-*` utility on `<body>` loses to the existing `body` background). This is fine for styling new markup; to override an existing global rule, edit that rule or use `!` (e.g. `bg-white!`).
- Tailwind dev gotcha: the dev server scans source files for used classes at startup. If you add a brand-new file using utilities that don't appear anywhere else, restart `astro dev` so the new utilities are generated (production `astro build` always regenerates from scratch).
- CI/CD: `.github/workflows/ci.yml` (build + `wrangler deploy --dry-run`, no secrets) runs on PRs/branch pushes; `.github/workflows/deploy.yml` deploys to Cloudflare Workers on pushes to `main` using the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets. `wrangler deploy --dry-run` needs a prior `npm run build` (it reads the Astro-generated `dist/server/wrangler.json`) and is the way to validate the Worker bundle locally without Cloudflare credentials.
- Zaraz cache lifetimes: `/cdn-cgi/zaraz/s.js` is not a Worker asset. Zone ID `41a145bf2688a227f9e321a31055fe19` is in `deploy.yml`; deploy runs `npm run cf:zaraz-cache` to upsert `Cache-Control: public, max-age=604800` (token needs Transform Rules Edit). Dashboard fallback is in README.
- Retired paths stay as 301s in `public/_redirects` (`/home/`, `/under-construction/`, `/comments/feed/`, `/phone-systems/` → Managed IT). Exact `/home/` only — never a `/home/*` splat.
