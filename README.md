# Cybercon Solutions Web

Astro site for [cybercon-solutions.com](https://cybercon-solutions.com) — managed IT & cybersecurity (South Florida).

**Stack:** Astro 7 · Cloudflare Workers (`@astrojs/cloudflare`) · Turnstile · Pagefind · Auth0 client area

**Brand:** [cybercon-brand-identity](../cybercon-brand-identity)

## Cutover note

Production should serve this Astro Worker (`cybercon-solutions-web`), not the older static coming-soon HTML. After merge to `main`, trigger the Cloudflare Workers Git deploy (or `npm run deploy` with Wrangler auth). Confirm `/services/managed-it/`, `/sitemap.xml`, `/sitemap-index.xml`, `/sitemap.txt`, and `/llms.txt` return 200.

## Features

- EN / ES homepage with full-bleed hero video (server racks), assessment form + Turnstile
- Free lite website check on Web Design & Development (`/services/web-design-development/#site-check`, short URL `/site-check/` redirects) → `/api/site-check` — surface teaser (live fetch, BuiltWith, Gemini/OpenAI/Anthropic or heuristic) that surfaces one finding and CTAs to call / book a deeper assessment; Attio lead capture
- Free lite breach check on Cybersecurity (`/services/cybersecurity/#breach-check`, short URL `/breach-check/` redirects) → `/api/breach-check` — Have I Been Pwned email exposure snapshot + assessment CTA; Attio lead capture
- Free email DNS check on Cybersecurity (`/services/cybersecurity/#email-auth`, short URL `/email-auth/` redirects) → `/api/email-auth` — public DMARC, SPF, DKIM, BIMI, MTA-STS, and TLS-RPT score via Cloudflare DNS; optional work-email follow-up to Attio
- MTA-STS policy is served by the Worker at `mta-sts.cybercon-solutions.com` from `MTA_STS_MODE` (default `testing`, MX hosts from the zone export). DNS discovery and TLS-RPT are manual: `docs/security/DNS-EMAIL-REMEDIATION.md`. Deploy does not write those records.
- Lead-assist chat widget sitewide → `/api/chat` — rotating AI guides (**Sophia**, **Luci**, **Gabriella**, **Angel**) with headshots; in-widget language toggle; allowlisted Cybercon knowledge (Gemini/OpenAI/Anthropic or FAQ fallback); CTA chips to assessment / site check / contact; optional Attio lead when a work email appears
- Privacy & Cookie Policy (`/privacy/`, `/es/privacy/`) + consent banner with separate analytics and marketing opt-in (`cybercon_consent` / `cybercon-consent-v2`)
- Google Analytics loads only after analytics consent; Apollo.io loads only after marketing consent. Consent Mode v2 defaults to denied. Global Privacy Control rejects both unless the visitor already chose.
- SEO: meta, OG/Twitter, JSON-LD, sitemap, hreflang
- ADA: skip link, landmarks, labels, focus styles, reduced-motion hero fallback
- Agent-ready (isitagentready.com): `robots.txt` + Content Signals + AI bot rules, `llms.txt`, plain-text `sitemap.txt` (one URL per line, `text/plain`), static Markdown twins at `/md/<path>.md` (linked via `rel="alternate" type="text/markdown"`; `Accept: text/markdown` only reaches dynamic routes, since prerendered pages are served before the Worker), Link headers, API catalog, auth.md, MCP server card, Agent Skills, WebMCP tools, Web Bot Auth JWKS
- Pagefind site search
- Auth0-protected `/client/` area

### Cookie consent & ePrivacy (prior consent)

Non-essential cookies and trackers must not run until the visitor opts in. Analytics (Google Analytics) and marketing (Apollo.io) are separate switches, both off until allowed. Rejecting non-essential cookies leaves only strictly necessary ones (consent preference, Turnstile on forms, client-area session, chat session after the widget is opened).

| Piece | Behavior |
|-------|----------|
| Banner | First visit: Accept all and Reject non-essential (equal buttons) plus Preferences. Both toggles start off. Footer **Cookie settings** reopens preferences. Closing or scrolling is not consent. |
| Storage | Cookie `cybercon_consent` + `localStorage` `cybercon-consent-v2` for 12 months. Legacy `cybercon-consent-v1` = `accept` migrates to analytics only and the banner shows again. |
| Google Consent Mode | Defaults denied. Analytics grants `analytics_storage`. Marketing grants `ad_storage`, `ad_user_data`, and `ad_personalization`. |
| Global Privacy Control | `navigator.globalPrivacyControl` or `Sec-GPC: 1` rejects both categories and shows “Privacy signal honored”. A saved version-2 choice wins. `/.well-known/gpc.json` advertises support. |
| Consent log | `POST /api/consent/` stores a hashed random visitor id, choices, version, and source (`banner` or `gpc`) in D1 database `cybercon-consent-log` (`CONSENT_DB`, id in `wrangler.jsonc`). No IP, name, or email. Same-origin only. Soft daily caps (`CONSENT_IP_DAILY_LIMIT` 40, `CONSENT_VISITOR_DAILY_LIMIT` 12, `CONSENT_GLOBAL_DAILY_LIMIT` 5000) use the Cache API; the IP is a cache key and is not stored. |
| Zaraz | If Zaraz consent purposes exist, the runtime sets each purpose from its name. Otherwise `setAll` runs only when both categories are on. |

**Cloudflare Zaraz Consent Management (dashboard):** when you load tools through Zaraz, enable CMP so tools wait for consent:

1. Cloudflare dashboard → **Zaraz** → **Consent** for zone `cybercon-solutions.com`
2. Turn on **Enable Consent Management**
3. Add purposes for Analytics and Marketing. Assign Google Analytics to Analytics and Apollo (or any visitor-identification tool) to Marketing. The site sets a purpose when its name matches analytics vs marketing/advertising; otherwise Zaraz tools stay off unless both categories are on.
4. Prefer **hiding Zaraz’s default modal** (or leave it off) — this site’s banner is the UI; it calls the Zaraz Consent API when present
5. Re-check purpose assignment whenever you add a new Zaraz tool (unassigned tools skip consent by default)

Do **not** load third-party marketing/analytics scripts outside this consent gate.
## Hosting: Cloudflare Workers (Workers & Pages)

**Do not create a legacy Pages project.** Astro 7 + `@astrojs/cloudflare` deploys as a **Worker with static assets** (SSR for forms, Turnstile, Auth0 `/client/`). Use the shared **Workers & Pages** area, but create/connect a **Worker** named `cybercon-solutions-web`.

Worker / package name: `cybercon-solutions-web` (`wrangler.jsonc` + `package.json`).

### One-click: connect GitHub in the dashboard

1. Push this repo to GitHub: [yacosta/cybercon-solutions-web](https://github.com/yacosta/cybercon-solutions-web) (initial commit required if the remote is empty).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Workers** (Import a repository / Connect to Git).
3. Select GitHub repo `yacosta/cybercon-solutions-web`, production branch `main`.
4. Name the Worker: **`cybercon-solutions-web`**.
5. Use these **Build** settings:

| Setting | Value |
|---------|--------|
| **Project / Worker name** | `cybercon-solutions-web` |
| **Root directory** | `/` (repo root; leave blank) |
| **Build command** | `npm run build` |
| **Deploy command** | `npx wrangler deploy` |
| **Non-production deploy** | `npx wrangler versions upload` (default) |
| **Node version** | `22` (Build variable `NODE_VERSION=22`, or ensure account default ≥ 22.12) |

6. After the first successful build, open the Worker → **Settings → Domains & Routes** (Custom Domains) and attach `cybercon-solutions.com` (and `www` if needed).
7. Set **runtime** env vars under **Settings → Variables and Secrets** (table below). Build-only vars go under **Settings → Build** if you need secrets at compile time; this project reads secrets at runtime.

`npm run build` runs `astro build` then Pagefind into `dist/client/pagefind`. Astro redirects Wrangler to `dist/server/wrangler.json` and serves assets from `dist/client`.

### CLI deploy (local)

Requires `npx wrangler login` once (OAuth). Not authenticated in this environment yet.

```bash
npm run build
npx wrangler deploy
# or: npm run deploy   # build + deploy
```

### CI/CD: GitHub Actions → Cloudflare Workers

This repo ships two workflows in `.github/workflows/`:

| Workflow | Trigger | What it does |
|----------|---------|--------------|
| `ci.yml` | Pull requests to `main`, pushes to non-`main` branches | `npm ci` → `npm run build` → `wrangler deploy --dry-run` (bundles the Worker, no Cloudflare credentials needed) |
| `deploy.yml` | Pushes to `main`, manual `workflow_dispatch` | `npm ci` → `npm run build` → `wrangler deploy` (production) |

Add these **GitHub repository secrets** (Settings → Secrets and variables → Actions) for `deploy.yml`:

| Secret | Notes |
|--------|--------|
| `CLOUDFLARE_FLUSH_CACHE` | **Zone token.** API token with **Zone → Cache Purge → Purge**, **Zone → Transform Rules → Edit**, and **Zone → Zone → Read**. Zone Resources must include `cybercon-solutions.com`. Deploy reads this first for `npm run cf:purge-cache` and `npm run cf:zaraz-cache`. Put it on the **`production` environment** (or repo secrets — both are visible to `deploy.yml`). |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with the **Edit Cloudflare Workers** template permissions. That template is account-scoped and **cannot** call zone APIs (purge / Zaraz transform / redirects return 401 code 10000). |
| `CLOUDFLARE_ZONE_API_TOKEN` | Optional fallback zone token. For Zaraz: **Zone → Transform Rules → Edit** + **Account → Account Rulesets → Read**. |
| `CLOUDFLARE_ACCOUNT_ID` | Target Cloudflare account ID (`61ffaf16829b400974986c7576f6165d`) |

Zone ID for `cybercon-solutions.com` is `41a145bf2688a227f9e321a31055fe19` (wired into `deploy.yml` for the Zaraz cache step; not a secret).

#### CI smoke checks

After `npm run build`, `ci.yml` runs `node scripts/ci-smoke-checks.mjs` — a small, dependency-free script that guards against regressions that have shipped before: a stale "coming soon" placeholder build, a missing detailed-health/about route, a rolled-back security header, or `src/lib/lead-delivery.ts` silently reporting success with no configured sink. It also runs `npm audit --omit=dev --audit-level=high` with `continue-on-error: true` (informational only).

**Recommended next steps for CI** (intentionally not added yet — heavier deps/setup than this pass covers):

- **Playwright** for real end-to-end coverage of the assessment/contact forms, `#site-check`, and `#breach-check` against a running preview build.
- **axe-core** (via `@axe-core/playwright` or a standalone CLI) for automated accessibility regressions on key templates (homepage, service pages, blog).
- **Lighthouse CI** to track Core Web Vitals (especially homepage LCP) and fail on budget regressions.

#### Purge Cloudflare edge cache (post-deploy)

HTML is cacheable (`Cache-Control: public, max-age=0, must-revalidate`). Edge PoPs can still serve `cf-cache-status: HIT` after a Worker deploy until the zone cache is flushed. Deploy runs `npm run cf:purge-cache` (`purge_everything` for zone `41a145bf2688a227f9e321a31055fe19`).

If that step fails with **401 Authentication error (code 10000)**, the Workers `CLOUDFLARE_API_TOKEN` cannot purge. Set **`CLOUDFLARE_FLUSH_CACHE`** (repo or the `production` environment) to a token with **Zone → Cache Purge → Purge**.

Dashboard fallback: Caching → Configuration → Purge Cache → **Purge Everything** (or Custom Purge → Hostname `cybercon-solutions.com` and `www.cybercon-solutions.com`). Query strings are not part of this zone’s cache key — `?v=` will not bust HTML.

#### Zaraz `s.js` browser cache (Lighthouse)

`/cdn-cgi/zaraz/s.js` is injected by Cloudflare Zaraz — it is **not** covered by `public/_headers`. Deploy runs `npm run cf:zaraz-cache` with `CLOUDFLARE_FLUSH_CACHE` to upsert a Response Header Transform (`Cache-Control: public, max-age=604800`). The Workers `CLOUDFLARE_API_TOKEN` returns 401 on that zone API.

If that step fails (token missing Transform Rules Edit), create the rule once in the dashboard:

1. Rules → Overview → Create rule → **Modify response header**
2. When: `(starts_with(http.request.uri.path, "/cdn-cgi/zaraz/s.js"))`
3. Then: Set static → `Cache-Control` = `public, max-age=604800` (7 days)

#### Retired URLs

Old paths live in `public/_redirects` (301, not 404/5xx):

| Old URL | Destination |
|---------|-------------|
| `/home/` | `/` |
| `/under-construction/` | `/` |
| `/comments/feed/`, `/feed/` | `/blog/` |
| `/phone-systems/` | `/services/managed-it/` (retired service URL — not a live page to index) |

Keep `/home/` exact. A `/home/*` splat would override the more specific `/home/web-design-development` rules. Do not add a new page for a retired slug.

Indexable URLs use a trailing slash. Cloudflare `html_handling: force-trailing-slash` would **307** `/page`, `/page.html`, and `/page/index.html`. `public/_redirects` overrides those with **301**s so Search Console can consolidate them. `npm run build` runs `scripts/check-canonical-redirects.mjs` and fails if any `sitemap.txt` URL (including `/es/`) is missing one of those static 301s, or if the rule sits below the first splat. `/404/`, `/search/`, and `/es/search/` are noindex and stay out of the sitemap; their non-canonical variants still 301.

Runtime variables/secrets (Turnstile, Web3Forms, Auth0, `SESSION_SECRET`) are **not** needed by the workflows — set those on the Worker itself (table below). GitHub Actions is an alternative to the dashboard **Workers Builds** Git integration above; use one or the other to avoid double deploys.

### Environment variables (Workers → Settings → Variables and Secrets)

Set these on the **Worker** `cybercon-solutions-web` (not GitHub Actions secrets). The app reads them at runtime via `cloudflare:workers`.

**Important:** Prefer **Secret** type for anything sensitive. Plaintext dashboard vars used to be wiped on each GitHub deploy; the Worker now uses `keep_vars` so plaintext vars persist. Secrets (like `ATTIO_API_KEY`) always persist.

| Variable | Required | Notes |
|----------|----------|--------|
| `PUBLIC_TURNSTILE_SITE_KEY` | Yes (prod forms) | Cloudflare Turnstile site key (also set as a **Build** var if you want it baked into prerendered HTML) |
| `TURNSTILE_SECRET_KEY` | Yes (prod forms) | Turnstile secret |
| `WEB3FORMS_ACCESS_KEY` | Optional | Email alert for assessment submissions (backup; Attio is primary) |
| `ATTIO_API_KEY` | **Required for CRM** | Upserts form submitters to Attio as People/Companies (prospects) |
| `ATTIO_PROSPECTS_LIST_ID` | Optional | Attio People list ID/slug to add each prospect into |
| `PUBLIC_GA_MEASUREMENT_ID` | Optional | GA4 ID; loads only after analytics consent |
| `PUBLIC_APOLLO_APP_ID` | Optional | Apollo.io website tracker app ID; defaults on; set `off` to disable; loads only after marketing consent |
| `AUTH0_DOMAIN` | For client area | e.g. `your-tenant.auth0.com` |
| `AUTH0_CLIENT_ID` | For client area | |
| `AUTH0_CLIENT_SECRET` | For client area | Secret |
| `AUTH0_BASE_URL` | For client area | `https://cybercon-solutions.com` |
| `AUTH0_AUDIENCE` | Optional | |
| `SESSION_SECRET` | For client area | Long random string (Secret) |
| `ANTHROPIC_API_KEY` | For AI site check | One of Gemini / OpenAI / Anthropic (Secret). Auto-picks Gemini → OpenAI → Anthropic |
| `GEMINI_API_KEY` | Preferred for site check | Google AI Studio key — Gemini Flash + Search grounding (recommended) |
| `OPENAI_API_KEY` | Alt for site check | OpenAI key — Responses API + web_search, else chat JSON |
| `SITE_CHECK_AI_PROVIDER` | Optional | Force `gemini` \| `openai` \| `anthropic` |
| `SITE_CHECK_AI_MODEL` | Optional | Override default model for the chosen provider |
| `BUILTWITH_API_KEY` | Optional | BuiltWith Free API — tech chips / verification |
| `SITE_CHECK_WEBHOOK_URL` | Optional | If set, proxy scans to n8n (or similar) instead of the native Worker pipeline |
| `SITE_CHECK_IP_DAILY_LIMIT` | Optional | Soft per-IP daily cap (default `2`) |
| `SITE_CHECK_GLOBAL_DAILY_LIMIT` | Optional | Soft global daily cap (default `25`) |
| `HIBP_API_KEY` | For breach check | Have I Been Pwned API v3 key (Secret) — https://haveibeenpwned.com/API/Key |
| `BREACH_CHECK_IP_DAILY_LIMIT` | Optional | Soft per-IP daily cap (default `2`) |
| `BREACH_CHECK_GLOBAL_DAILY_LIMIT` | Optional | Soft global daily cap (default `25`) |
| `EMAIL_AUTH_IP_DAILY_LIMIT` | Optional | Soft per-IP daily cap for the email DNS check (default `8`) |
| `EMAIL_AUTH_GLOBAL_DAILY_LIMIT` | Optional | Soft global daily cap for the email DNS check (default `80`) |

Optional build variable: `NODE_VERSION=22`.

**Verify bindings:** `GET https://cybercon-solutions.com/api/health` should return `"attio": true` (and `"turnstile": true` / `"auth0": true` / `siteCheck.builtwith` / `breachCheck.hibp` when those secrets are set). If those flags are `false`, the Worker does not have the secret yet — form submits will still return `{ ok: true }` but skip CRM, and `/client/` will not start Auth0 login.

### Connect Attio (assessment form → CRM)

Website forms already call Attio when `ATTIO_API_KEY` is present. Production is live when `/api/health` shows `"attio": true`.

1. In [Attio](https://app.attio.com/) → **Workspace settings → Developers → API keys**, create a key with:
   - `record_permission:read-write`
   - `object_configuration:read`
   - `note:read-write`
   - Optional (prospects list): `list_entry:read-write`, `list_configuration:read`
2. Cloudflare dashboard → **Workers & Pages** → **`cybercon-solutions-web`** → **Settings → Variables and Secrets**:
   - Add **`ATTIO_API_KEY`** as a **Secret** (paste the Attio key)
   - Optional: **`ATTIO_PROSPECTS_LIST_ID`** (People list ID or slug)
3. Confirm: `GET https://cybercon-solutions.com/api/health` → `"attio": true`
4. Submit `/assessment/` once — a Person (+ Company, note) should appear in Attio within seconds

Do **not** put the Attio key in GitHub. Only the Worker needs it.

### Internal: Attio ↔ Notion (ops wiki, not the website)

Keep **Attio** as the CRM of record for website leads. Connect **Notion** only for internal docs/ops (playbooks, prospect checklists, meeting notes). Do **not** send form posts from the website to Notion.

Official help: [Attio Notion app](https://attio.com/help/apps/automations-apps/notion-app)

**1. Install the Notion app in Attio** (workspace admin)

1. Attio → workspace name → **Workspace settings → Apps**
2. Open **Notion** → **Install**

**2. Create a Notion connector + store the token in Attio**

1. In the [Notion developer portal](https://www.notion.so/my-integrations) (or Attio’s linked “New connection” flow), create a connection with **Access token** auth
2. Enable content capabilities: **Read**, **Insert**, **Update**, plus **Read user information**
3. Mark it installable in your Notion workspace; copy the token
4. Attio → **Workspace settings → Apps → Notion → Workspace connection → Connect** → paste the token

**3. Share Notion pages with the connector**

Notion only exposes pages you explicitly share:

1. Open the parent page or database in Notion → **⋯ → Connections → Add connections**
2. Add your Attio/Notion connector

**Recommended Cybercon starter setup**

Notion database **Website prospects** (target schema):

| Property | Type | Notes |
|----------|------|--------|
| **Name** | Title | Mapped from Person full name |
| **Email** | Email | Add in Notion if missing, then map Person email |
| **Company** | Text | Mapped from linked Company name |
| **Source URL** | URL | Set as a **static** value in the workflow (not a Person field) |
| **Attio URL** | URL | Mapped from Person Attio URL |

**Live workflow (Attio → Notion)** — `Website prospect → Notion` is **On**:

| Notion field | Mapping |
|--------------|---------|
| Title (Name) | Person full name |
| Company | Linked Company → Name |
| Attio URL | Person Attio URL |
| Source URL | *(fill next — see below)* |
| Email | *(add property in Notion first — see below)* |

**If the Person is in Attio but not in Notion**

1. Attio → that workflow → **Runs**: did it fire? Any red error?
2. Notion → **Website prospects** → **⋯ → Connections** → confirm the Attio Notion connector is added.
3. **Upsert caveat (most common):** the website uses Attio’s email upsert. A **repeat email updates** an existing Person and does **not** fire **Record created**.  
   - Quick test: submit `/assessment/` with a **brand-new email**.  
   - Or change the trigger to also catch updates, e.g. **Record updated** on People (filter: Description contains `Website prospect`), or **Attribute value changed** on Description.
4. Manually: open the Person in Attio → run the workflow once (if the UI offers **Run** / **Test**) to backfill Notion for that record.

**Finish Email + Source URL**

1. **Email:** In Notion → Website prospects → add property **Email** (type Email). Re-open the Attio workflow action so it reloads the schema, then map **Email** → Person’s email address.
2. **Source URL:** Edit the same Notion action → set **Source URL** to the literal  
   `https://cybercon-solutions.com/assessment/`  
   (do not map from a Person attribute — website source is not a standard Attio People field).
3. You do **not** need `ATTIO_PROSPECTS_LIST_ID` or a custom Source attribute for this; a static Source URL is enough for assessment leads.
4. Test: submit https://cybercon-solutions.com/assessment/ with a **new email** → new row in **Website prospects**.

Optional later: **Create page** under a “Won deals” parent when a deal stage changes; **Add content to page** for meeting notes.

No website or Cloudflare secrets are required for Attio ↔ Notion.

### Auth0 client area (`/client/`)

The login UI and OAuth routes are already in the app. You only need an Auth0 Application + Worker secrets.

1. In [Auth0 Dashboard](https://manage.auth0.com/) → **Applications → Applications → Create Application**
   - Name: `Cybercon Solutions Web`
   - Type: **Regular Web Application**
2. On the app **Settings** tab, set:

| Field | Value |
|-------|--------|
| **Allowed Callback URLs** | `https://cybercon-solutions.com/client/callback` (plus `http://localhost:4321/client/callback` for local) |
| **Allowed Logout URLs** | `https://cybercon-solutions.com/client/` (plus `http://localhost:4321/client/`) |
| **Allowed Web Origins** | `https://cybercon-solutions.com` (plus `http://localhost:4321`) |

3. Copy **Domain**, **Client ID**, and **Client Secret** from that page.
4. On Cloudflare → Workers → `cybercon-solutions-web` → **Settings → Variables and Secrets**, add:

| Name | Type | Value |
|------|------|--------|
| `AUTH0_DOMAIN` | Text or Secret | e.g. `your-tenant.us.auth0.com` (no `https://`) |
| `AUTH0_CLIENT_ID` | Text or Secret | from Auth0 |
| `AUTH0_CLIENT_SECRET` | **Secret** | from Auth0 |
| `AUTH0_BASE_URL` | Text or Secret | `https://cybercon-solutions.com` |
| `SESSION_SECRET` | **Secret** | long random string (`openssl rand -base64 48`) |

Re-add these after enabling `keep_vars` if a prior deploy cleared plaintext values. Then confirm `/api/health` → `"auth0": true`.

5. Confirm: `GET /api/health` → `"auth0": true`, then open `/client/` → **Sign in**.

Optional: create a test user under Auth0 → **User Management → Users** if you are not using a social connection yet. Leave `AUTH0_AUDIENCE` empty unless you also configure an Auth0 API.

### DNS-AID (optional, Level 5 agent score)

In Cloudflare DNS for `cybercon-solutions.com`, add SVCB/HTTPS discovery:

- Name: `_index._agents`
- Type: `SVCB` (or HTTPS)
- Target: `cybercon-solutions.com`
- ALPN: `h2,h3` port `443`

## Local development

```bash
cp .env.example .env
npm install
npm run dev
```

```bash
npm run build    # astro build + sitemap.txt + pagefind
npm run preview
```

## Agent readiness checklist

After deploy, scan: `POST https://isitagentready.com/api/scan` with `{"url":"https://cybercon-solutions.com"}`

Expect passes for content-site checks:

- Discoverability: robots.txt, sitemap, Link headers
- Content: Markdown negotiation
- Bot control: AI bot rules + Content Signals + Web Bot Auth directory
- Protocol: API catalog, auth.md, MCP card, OAuth discovery (Auth0 or stub), Agent Skills, WebMCP

## Privacy & cookies

- Banner: Accept all / Reject non-essential / Preferences; `localStorage.cybercon-consent-v2`
- Footer **Cookie settings** reopens the dialog
- Policy pages mirror live-site legal content (Auth0, Turnstile, Workers hosting)

## Project layout

```
src/
  components/   Hero, AssessmentForm, SiteCheck, CookieBanner, PrivacyPage, …
  layouts/      BaseLayout (SEO + ADA + WebMCP)
  pages/        /, /es/, /services/, /privacy/, /client/, /api/, /search/
  lib/          auth0, turnstile, seo, markdown-pages, site-check/
public/
  robots.txt, sitemap.txt, llms.txt, auth.md, openapi.json, _headers, .assetsignore
  .well-known/  api-catalog, mcp, agent-skills, cats.txt, web-bot-auth JWKS
  videos/       hero-server-racks.webm, hero-poster.{avif,webp,jpg} (+ 768/960w)
```
