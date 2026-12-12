---
name: web-quality-standards
description: >-
  Enforce Cybercon Solutions web quality standards for Core Web Vitals (especially
  LCP), SEO link text, color contrast, cache lifetimes (Zaraz), accessibility, and
  marketing copy voice when editing pages, layouts, components, tokens, i18n,
  service/industry data, or blog content. Use for Lighthouse, PageSpeed, SEO
  audits, a11y reviews, hero media, brand color changes, and new service or
  marketing pages. After fixing a new audit/quality finding, update this skill
  so the rule sticks.
paths:
  - "src/**/*.{astro,css,ts,tsx,md}"
  - "public/**/*"
  - ".cursor/skills/web-quality-standards/**"
  - ".cursor/rules/web-quality-standards.mdc"
---

# Cybercon web quality standards

Read this skill before shipping UI, SEO, performance, brand-token, or marketing-copy changes.
These rules come from production audit fixes — follow them on every related change.

## Maintaining this skill (required)

When you fix a **new** Lighthouse, PageSpeed, SEO, a11y, brand-quality, or marketing-copy finding:

1. **Codify it here** in the matching section (or add a section) with the concrete rule, the wrong pattern to avoid, and the file paths involved.
2. **Update the checklist** below with a one-line verification item.
3. **Update Related files** if new scripts/configs are involved.
4. **Mirror non-negotiables** in `.cursor/rules/web-quality-standards.mdc` (keep that file short).
5. If the fix needs dashboard/CI setup (not app code), document the durable procedure in `README.md` and link it from this skill — same pattern as Zaraz cache.

Do this in the **same PR** as the fix whenever practical. Do not leave tribal knowledge only in the PR description.

## Marketing copy voice (anti-AI tells)

When writing or editing homepage, service, industry, assessment/contact, chat, or blog copy (`src/i18n/{en,es}.ts`, `src/data/service-details.ts`, `src/data/services.ts`, `src/data/industries.ts`, `src/data/ai-security-page.ts`, `src/data/web-design-page.ts`, `src/content/blog/`, `src/lib/markdown-pages.ts`, chat knowledge):

1. **Industry pages are the voice model.** Prefer concrete scenes (shared clinic passwords, billable afternoon lost to a frozen laptop, backups never restored) over abstract MSP slogans. Match new service/marketing copy to that specificity.
2. **No third-paragraph SEO echoes on service overviews.** Aim for ~two short paragraphs (~60–100 EN words). Do not restate Cooper City/Davie + the offer + a CTA in a third block that only exists for keywords.
3. **Do not reintroduce the anti-hype denial stack** as a brand tic — avoid reflexive “theater / teatro,” “not a slide deck of buzzwords,” “not another demo,” “enterprise theater,” “ticket theater,” “No theater. No moonshots.” Prefer one concrete proof (SLA, sample QBR, named local scenario) instead.
4. **Trust mantra once per surface.** “A real engineer replies within one business day” / ES “Un ingeniero de nuestro equipo responde en un día hábil” belongs on form microcopy or the page reply note — not also in overview, process, FAQ, chat welcome, and CTA body on the same page. Elsewhere prefer “we reply” / “respondemos.”
5. **Avoid LLM cadence tells:** stacked “clear picture / clear next steps / clear owner,” “Plain English. No obligation.” triads, “Full stop.”, “Here’s our bias, stated plainly,” “execute strategy,” “when things get loud,” “boring work that prevents outages.”
6. **Spanish is Colombian Spanish** for user-facing ES. Prefer professional **culto** American Spanish for Colombia — not Spain defaults and not slang on B2B pages.
   - **Authorities:** [Colombian Spanish learner’s dictionary](https://colombianspanish.co/blog/colombian-spanish-learners-dictionary) for everyday Co usage; ASALE *Diccionario de americanismos* (DA, 2010) for whether a form is American and which countries mark it (**Co** = Colombia). The DA is **descriptive** (geographic/sociolinguistic marks), not a “Spain is normal / America is special” style guide — treat American culto forms as full Spanish. Prefer Co-marked or pan-American culto terms when they differ from peninsular; skip rural/pop/vulgar DA marks on marketing pages. See Bravo García (2015) overview of the DA’s criteria (indigenous loans, American creations, Spanish lexemes with American senses, archaisms alive in America, other-language loans such as *carro*).
   - Lexicon: `en sitio` (not `in situ`); `fallas` for break/fix (not `averías`); `concientización` (not `concienciación`); `computador` / `computador portátil` (not `ordenador`); `celular` (not `móvil`); `correo` (not bare `email`); prefer `agendar` / `ingresa` / `cita`; `costo`; `colaborar` as everyday “help out”; `listo` for OK/done; `sin rodeos` / ir al grano for plain-talk CTAs; tú form as already used.
   - Avoid B2B slang (`chévere`, `bacano`, `parce`, `¡de una!`, `dar papaya`) — fine in chat tone experiments, not in service/hero copy.
   - `playbook` → **libro de tácticas**; tech `stack` → **stack tecnológico**; relationship `partner` → **proveedor** (not `aliado`/`socio`); `engagement` → **proyecto** (or **acompañamiento**); `handoff(s)` → **traspaso(s)**; fragile `demos` → **demostraciones**; `agentic MDR` → **MDR agéntico**.
   - `roadmap` → **plan estratégico** (not `hoja de ruta` / calqued *roadmap*).
   - `scorecard` → **cuadro de mando** (default corporate metrics); **tablero de control** when stressing visual monitoring; **matriz de indicadores** when it is strictly a KPI/metrics list.
   - `guardrails` → **pautas de control** (operational boundaries); **lineamientos de cumplimiento** (governance / ethics / legal); **parámetros de seguridad** (risk management or AI safety limits). Not *barandillas*.
   - Security: active threat → **incidente de seguridad**; gaps → **vacío(s)** (never `brecha` for gaps); HIBP/data leak → **filtración**.
   - `backup` (data files / IT): **copia de seguridad** (standard professional); **respaldo** as corporate shorthand (e.g. *hacer un respaldo*, *trabajos de respaldo*). Never leave English *backup* in ES.
   - `backup` (business / ops): contingency plan → **plan de contingencia**; secondary vendor → **proveedor de respaldo**; standby hardware/generators → **sistema de reserva** / **sistema alterno**. Do not use data-backup wording for staffing (“needs backup” → **refuerzo**) or “SOC-backed” (**con soporte del SOC**, not *con respaldo SOC*).
   - `headcount` → **planta de personal** / **número de colaboradores**; budget contexts → **aprobación de planta** / **cupos de contratación**.
   - `prompting` → **diseño de prompts** / **formulación de instrucciones (*prompts*)**; formal docs → **redacción de instrucciones para modelos de IA**. Italicize or quote *prompt* on first use.
   - `defaults` → **valores predeterminados** / **configuración por defecto**.
   - `deck` → **presentación** (de diapositivas); not calqued *deck*.
   - `checkbox` (UI) → **casilla de verificación**; figurative “checkbox exercise” → **ejercicio de mero cumplimiento** / **cumplir por cumplir**.
   - `P&L` → **estado de resultados** or Colombian corporate **P&G** (pérdidas y ganancias); “own the P&L” → **tener la responsabilidad del P&G**.
   - `shadow AI` → **IA en la sombra**; in risk reports prefer the explanatory form: **uso no autorizado de herramientas de IA por fuera del control de TI**.
   - `moonshot` → **apuesta ambiciosa** / **iniciativa de alto riesgo y alto impacto**.
   - `legacy` (tech) → **sistemas heredados** (also *infraestructura legada*); reputation → **legado**.
   - `keynote` → **conferencia magistral** / **ponencia principal**.
   - `retainer` → **anticipo de honorarios** / **contrato de honorarios mensuales por disponibilidad**; ongoing advisory → **contrato de asesoría permanente**.
   - `busywork` → **trabajo de relleno** / **tareas operativas sin valor agregado**.
   - `one-pager` → **resumen ejecutivo de una página** / **documento de una página**.
   - `warehouse` → **bodega** (prefer over *almacén* in Co); data warehouse → **bodega de datos**.
   - `journey` / customer journey → **recorrido** / **recorrido del cliente** (prefer over *viaje del cliente*).
   - `counsel` → **asesor jurídico** / **abogado asesor**; General Counsel → **director jurídico** / **vicepresidente jurídico**.
   - `tabletop` / *tabletopeado* → **ejercicio de simulación de mesa** / **simulacro de escritorio** (never the Spanglish verb).
   - Keep EN + ES in sync when strings change. Every `en` string needs a true one-to-one `es` pair (same meaning, Colombian Spanish). Scan `src/data/*.ts` for `es === en`, meaning drift, and leftover English in ES: `nonprofit`, marketing `copy`, `Briefing`, `FAQ` (use **Preguntas frecuentes**), `IR` (use **respuesta a incidentes**), `introduce(s)` (use **ingresa**). Nav labels like Retail/Fitness are untranslated if identical — use **Comercio minorista** / **Gimnasios**.
   - In healthcare copy, English *providers* are clínicos (**médicos** / **profesionales de la salud**), not **proveedores** (vendors).
   - HIBP sample `dataClasses` in `src/lib/breach-check/sample.ts` must be translated for the ES sample (`Email addresses` → **Direcciones de correo**, `Passwords` → **Contraseñas**, etc.). Leave the EN sample in English.

## Color contrast (brand coral)

- Brand coral token is `--coral: #c0392b` in `src/styles/tokens.css` (~4.96:1 on cream, ~5.44:1 on white).
- Do **not** revert to `#f26b5e` / `rgba(242, 107, 94, …)` for text or UI accents that sit on cream (`--cream`) or white.
- If changing coral (or any text-on-cream/white accent), verify WCAG AA (≥4.5:1) for normal text including `.eyebrow`.
- Safer deeper options if more margin is needed: `#B23A2E`. Do not use `#D6402F` for eyebrow/body accents (fails on beige).
- Keep logo/favicon SVG fills and hardcoded `rgba(...)` accents in sync with `--coral`.
- Focus rings that use coral should update their RGB to match (`--shadow-focus`).

## Descriptive link text (SEO + a11y)

- Never ship bare “Learn more” / “Saber más” / “Click here” / “Read more” as the sole link text when multiple links share that label.
- Use topic-specific copy via i18n templates, e.g. services `learnMoreAbout: '{name}: what’s included'` / industries `'IT built for {name}'` (ES equivalents in `es.ts`). Never bare “Learn more” / “Saber más”.
- Homepage services + industries cards: see `ServicesGrid.astro`, `IndustriesSection.astro`, `src/i18n/en.ts`, `src/i18n/es.ts`.
- Visible anchor text must include the destination topic (crawlers use text content; do not rely on `aria-label` alone for SEO).

## LCP / hero media (Core Web Vitals)

Homepage hero (`src/components/Hero.astro`) is the LCP surface:

1. **LCP element must be the prioritized `<img>`** inside `<picture>`, with:
   - `fetchpriority="high"`
   - `loading="eager"`
   - Prefer `decoding="sync"` on the LCP image
   - Never `loading="lazy"` on the LCP image
2. **Do not set `video[poster]`** when a full-bleed poster `<img>` already covers the hero. A video poster paints above the image and becomes an unprioritized LCP request (fails “fetchpriority=high should be applied”).
3. Keep the video transparent until playback starts (e.g. `.hero-video { opacity: 0 }` → `.is-playing`), then fade in after `play()` resolves.
4. **Preload must match the format `<picture>` actually selects.** If AVIF is first `<source>`, preload AVIF with `imagesrcset` + `imagesizes` + `fetchpriority="high"` (homepage: `src/pages/index.astro` / `es/index.astro`; service/blog/AI Security banners preload AVIF the same way). Do not preload WebP while Chrome picks AVIF.
5. Skip heavy hero video on narrow viewports / Save-Data / `prefers-reduced-motion` (existing behavior — keep it).
6. **Content photos ship AVIF → WebP → JPG** at 768 / 960 / 1280 (`bannerImage` in `src/lib/blog.ts`, `responsiveImage` in `src/lib/service-editorial.ts`, plus `AiSecurityPage` / CTA desk markup). New raster families need all three formats and widths before shipping.
7. On pages where a banner/feature image is LCP (`ServicePage`, `BlogPostPage`, `AiSecurityPage`), keep `fetchpriority="high"`, `loading="eager"`, and a matching AVIF `<link rel="preload" as="image">` in the head slot. Decorative LCP still uses `alt=""`; put meaningful alt on `og:image:alt` when the visible image is decorative (AI Security).
8. **Chat avatars:** JPG fallbacks must be the sized `*-avatar-160.jpg` (~160px), never the full `*-source.jpg` upload. Keep Luci/Gabriella sized like Sophia/Angel (`src/lib/chat/agents.ts`).

## Accessibility baselines

- Decorative images: empty `alt=""`; informative images: concise meaningful `alt`.
- Preserve heading order; one logical `h1` per page.
- Interactive controls need visible `:focus-visible` styles (site uses coral focus rings).
- Prefer real text over text-in-images for headlines and CTAs.
- **Wordmark accessible name (WCAG 2.5.3 Label in Name).** `src/components/Wordmark.astro` takes `homeLabel` (default EN “Cybercon Solutions home”). Header/Footer must pass a locale-specific label that still contains the visible lockup **CYBERCON SOLUTIONS** (ES: “Inicio de Cybercon Solutions”). Do not set an aria-label that contradicts or omits the visible brand text.
- **Spanish `/es/` pages must not leak English chrome.** Wordmark `aria-label`, client-area signed-in/error/env copy (`src/components/ClientPage.astro`), and SiteCheck validation errors (`src/components/SiteCheck.astro`) use locale strings. SiteCheck matches API `code` (`invalid_email` / `invalid_domain`) or both EN and ES error strings — never show the raw English API `error` on ES pages.

## SEO baselines

- Unique, descriptive titles and meta descriptions per locale. Soft targets are **50–60** characters for `<title>` and **120–155** for meta descriptions. Hard limits (enforced by `npm run seo:lengths` / `seo:verify`) are **45–70** and **110–165**. Never truncate mid-word or with ellipses. When humanizing ES copy, re-trim metas — glossary expansions (`copia de seguridad`, `libro de tácticas`, longer industry phrasing) often push ES past EN. Blog post `<title>` tags append ` | Cybercon` in `BlogPostPage.astro` — keep frontmatter titles short enough that the full string stays inside the hard max.
- `localePath` must stay idempotent: strip a leading `/es` before prefixing Spanish paths, and leave `#anchors` and external URLs unchanged. Do not hardcode `/es/es/`.
- Do not publish `https://x.com/cybercon-solutions` (hyphenated handles are invalid). Social profile URLs live on `site.social` in `src/lib/site.ts`.
- Sitemap `<lastmod>` comes from blog `updatedDate ?? pubDate`, an explicit `lastReviewed`, or `src/data/lastmod.json`. Never stamp build time (`new Date()`). Refresh the manifest with `node scripts/update-lastmod.mjs` only when visible content changes; shallow clones keep the committed file.
- Service/industry `directAnswer` (when present) is a 40–60 word paragraph immediately under the H1 (`data-direct-answer`) and the same paragraph under the Markdown H1. Claims must already appear on that page.
- JSON-LD `@id`s stay `<site>/#organization`, `<site>/#website`, `<site>/#founder`, and `<canonical>#webpage` (home is `https://cybercon-solutions.com/#webpage`). `buildConnectedGraph` union-merges shared `@id`s so `@type` arrays are not downgraded. `jsonLdScript` escapes `<`, U+2028, and U+2029.
- After EN/ES wording changes, re-check service/industry/blog metas for length, glossary leftovers in title tags/FAQ JSON-LD, and title↔H1 keyword alignment (e.g. keep *cumplimiento* / *recuperación ante desastres* in ES ranking copy when the H1 includes them).
- **Blog index titles must differ by locale.** EN may use `Blog | Cybercon Solutions`; ES must be localized (e.g. `Blog de TI e IA | Cybercon Solutions`) in `src/i18n/es.ts` and the `markdown-pages.ts` ES blog index frontmatter — do not ship identical EN/ES index titles.
- Internal links: descriptive anchors (see above); avoid duplicate identical CTAs to different URLs.
- Keep `hreflang` / canonical patterns used by `BaseLayout` intact when adding routes.
- **Trailing slashes are canonical.** `trailingSlash: 'always'` + Workers `html_handling: 'force-trailing-slash'`. `html_handling` alone **307**s `/page`, `/page.html`, and `/page/index.html` to `/page/`. GSC treats that temporary redirect as “Page with redirect” and will not consolidate the URL. Every URL in `public/sitemap.txt` needs three **static 301**s in `public/_redirects`, above the first splat: non-slash, `.html`, and `index.html` → the slashed canonical. That includes the Spanish homepage (`/es` and `/es.html` → `/es/`, plus `/es/index.html`). `scripts/check-canonical-redirects.mjs` fails `npm run build` when one is missing or sits below the splat (Cloudflare then counts it toward the 100 dynamic-rule limit). Do not add a `/*.html` splat.
- **Legacy `.html` URLs must 301, not 307.** `force-trailing-slash` maps `/page.html` → `/page/` with a temporary 307. Keep static **301** rules near the top of `public/_redirects` (legal pages + the high-value marketing block). Do **not** add a top-of-file `/*.html` splat — Cloudflare requires static rules before dynamic ones; a leading splat makes later static rows count toward the **100 dynamic redirect** limit and breaks `wrangler deploy`. GSC “Page with redirect” for `.html` / `www` / `http` variants is **expected exclusion** once redirects are permanent — do not try to make those URLs return 200.
- **Retired paths 301 in `_redirects`.** Keep `/home/`, `/under-construction/`, `/comments/feed/`, and `/feed/` pointing at `/` or `/blog/` (exact `/home/` only — never a `/home/*` splat, or `/home/web-design-development` aliases break). `/phone-systems/` is a retired service URL → `/services/managed-it/` (not a live page to index).
- **Sitemap hreflang must include `x-default`** (pointing at the EN URL). `@astrojs/sitemap` i18n omits it — keep the `serialize` hook in `astro.config.mjs` that appends `x-default` from the `en-US` alternate.
- **404 canonical is the slashed utility URL.** `src/pages/404.astro` passes `path="/404/"` so `rel="canonical"` is `https://cybercon-solutions.com/404/` (the URL that returns the document). A canonical of `/404` points at the 307/301 hop. The page stays `noindex, nofollow`. `/404`, `/404.html`, and `/404/index.html` 301 to `/404/`. Do not list `/404/` in the sitemap. Unknown routes still return HTTP 404 via Workers `not_found_handling`.
- **`noindex` is only for utility pages.** `BaseLayout` defaults to `index, follow`. `noindex, nofollow` is limited to `/search/`, `/es/search/`, `/404/`, and the client area. Do not set `noindex` on marketing, service, industry, legal, or blog pages. `absoluteUrl()` / `canonicalPath()` always emit `https://cybercon-solutions.com/.../` for directory paths (apex host, trailing slash), including when a caller omits the slash.
- **`/sitemap.xml` must resolve (not 404).** `@astrojs/sitemap` emits `sitemap-index.xml` + `sitemap-N.xml`. After lastmod rewrite, `scripts/apply-sitemap-lastmod.mjs` copies the index to `dist/client/sitemap.xml` so the conventional path returns the same sitemap index. Declare `Sitemap: …/sitemap.xml` in `robots.txt` (keep `sitemap-index.xml` and `sitemap.txt` too). Link `/sitemap.xml` from `BaseLayout`, the `Link` header, and `llms.txt`.
- **`/sitemap.txt` is the AI-readable URL list.** `npm run build` runs `scripts/write-sitemap-txt.mjs` after `@astrojs/sitemap` and writes the same indexable `<loc>` values (canonical `https` URLs, trailing slash, EN then ES, homepage first) to `dist/client/sitemap.txt` and `public/sitemap.txt`. Format is Google’s text sitemap: UTF-8, one absolute URL per line, no header, comments, or blank lines. Serve it as `text/plain; charset=utf-8` via `public/_headers` (agents often cannot read `application/xml`). Declare it in `robots.txt` next to `sitemap.xml` / `sitemap-index.xml`, and link it from `llms.txt`, the footer, and the `Link` header. Do not add `/search`, `/client`, `/api`, `/404`, or the `/md/*.md` Markdown twins.
- **Local managed IT pages must be linked from the site.** Cooper City, Davie, and Broward County pages under `/services/managed-it/<slug>/` (and `/es/…`) are linked from the footer “Areas We Serve” column, the managed IT service page, and sibling “Nearby service areas” nav on each local page. Do not leave them orphaned (sitemap-only).
- **Markdown twins are static files, not `Accept` negotiation.** Marketing pages are prerendered and Cloudflare serves them as assets before the Worker runs, so the `Accept: text/markdown` branch in `src/middleware.ts` never reaches them (it only fires on dynamic routes). `src/pages/md/[...path].ts` writes every entry in `src/lib/markdown-pages.ts` to `/md/<path>.md` at build (`/md/index.md`, `/md/services/managed-it.md`, `/md/es/about.md`); `BaseLayout` links each page's twin with `<link rel="alternate" type="text/markdown">` via `markdownUrlFor()`. `public/_headers` serves `/md/*` as `text/markdown` with `X-Robots-Tag: noindex` (the one allowed noindex outside utility pages — the HTML page is canonical). A new page needs a Markdown entry in `markdown-pages.ts`; do not advertise `Accept: text/markdown` in `llms.txt`, `llms-full.txt`, `auth.md`, or agent skills.
- **`llms.txt` vs `llms-full.txt`.** `public/llms.txt` is the hand-curated map: summary, About/founder, Pricing (managed IT = flat per-user monthly, figures not published; web design tiers from `web-design-page.ts`), Services, Locations, Industries, founder-leadership Case studies (labelled as not client engagements), Site, Agent discovery. `llms-full.txt` is generated by `src/pages/llms-full.txt.ts` from the same Markdown map (home, About, every service, every local page, every industry, contact) — do not recreate `public/llms-full.txt` (it would collide with the endpoint). Every URL in either file must resolve in `dist/client`; never print a bare directory prefix such as `/md/` as a URL.
- **Privacy pages** (`/privacy/`, `/es/privacy/`): ship `PrivacyPolicy` JSON-LD via `privacyPolicyJsonLd` in `PrivacyPage.astro`, keep EN/ES bodies aligned in `src/data/privacy.ts`, and keep both URLs in the sitemap (never `noindex` them).
- **Accessibility Statement** (`/accessibility/`, `/es/accessibility/`): keep EN/ES bodies aligned in `src/data/accessibility.ts` (Figment-style structure: approach, practices, non-conformance honesty, third parties, feedback/contact). Do not claim full WCAG conformance without a formal audit. Ship trailing-slash **301**s in `public/_redirects` (and ES `/accesibilidad/` aliases). Keep both URLs in the sitemap and footer; never `noindex` them.
- **Terms and Conditions** (`/terms/`, `/es/terms/`): keep EN/ES bodies aligned in `src/data/terms.ts` (Figment-style: use of site, IP, third-party links, no professional advice, warranties, liability, indemnification, changes, Florida governing law, contact). Link Privacy from the intro. Ship trailing-slash **301**s plus `/terms-and-conditions/` and ES `/terminos/` aliases; point legacy `/terms-of-service-*` rules at `/terms/` (not `/privacy/`). Keep both URLs in the sitemap and footer; never `noindex` them.
- **Trust Center** (`/trust/`, `/es/trust/`): keep EN/ES bodies aligned in `src/data/trust.ts` (vulnerability disclosure, `security.txt`, website controls, email/DNS honesty, privacy/accessibility/terms links, contact). Do not invent certifications or claim bug bounties. Ship trailing-slash **301**s plus ES `/confianza/` aliases. Keep both URLs in the sitemap and footer; never `noindex` them. Publish RFC 9116 `public/.well-known/security.txt` (`Contact`, `Expires` ≤1 year, `Canonical`, `Policy` → `/trust/`, `Preferred-Languages: en, es`) with `/security.txt` → well-known **301** and `text/plain` in `public/_headers`.
- **Blog posts are fully bilingual.** English lives in `src/content/blog/<slug>.md`; Spanish in `src/content/blog/es/<slug>.md` (same slug, full translated body — not title-only). Wire both in `src/lib/markdown-pages.ts`. Do not ship `/es/blog/...` with an English body or an “artículo en inglés” note.
- **Web design pricing Offers:** `/services/web-design-development/` ships `OfferCatalog` JSON-LD (`webDesignOfferCatalogJsonLd` in `src/lib/seo.ts`) from `src/data/web-design-page.ts` tiers (`priceMinUsd` / `priceMaxUsd` when priced; quote-only Custom omits numeric price). Keep it in sync when packages change. Published tiers: Essential $750, Growth $1,150 / $1,500, Custom scoped quote.

## Cache lifetimes (Zaraz)

- Worker/static assets: use `public/_headers` (e.g. `/videos/*` is already long-lived).
- **Zaraz** (`/cdn-cgi/zaraz/s.js`) is Cloudflare-injected, not a Worker asset — `_headers` cannot set its TTL.
- Zone ID `41a145bf2688a227f9e321a31055fe19` (`cybercon-solutions.com`) is wired into deploy + `scripts/ensure-zaraz-cache-header.mjs`.
- Deploy upserts a Response Header Transform so browsers get `Cache-Control: public, max-age=604800` on that path. API token needs **Transform Rules → Edit**; otherwise create the same rule in the dashboard (README → “Zaraz s.js browser cache”).
- After deploy, flush zone cache with `npm run cf:purge-cache` (`purge_everything`). Prefer GitHub secret `CLOUDFLARE_FLUSH_CACHE` (**Zone → Cache Purge**). A Workers-only `CLOUDFLARE_API_TOKEN` 401s zone purge. Dashboard: Caching → Configuration → Purge Cache. Query strings do not bust HTML.
- Do not try to “fix” Zaraz caching by vendoring or proxying `s.js` in the Astro app.
- As of the initial fix, the zone had **zero** Response Header Transform rules — the deploy step / dashboard rule is what creates the first one.

## Cookie consent / ePrivacy (prior consent)

Non-essential cookies and trackers must not run until the visitor opts in (ePrivacy / GDPR). Analytics and marketing are separate.

- Banner: `src/components/CookieBanner.astro`. First layer: **Accept all** and **Reject non-essential** at equal size, weight, and contrast, plus **Preferences**. Both optional toggles start off. Strictly necessary is always on. Footer **Cookie settings** reopens preferences.
- Closing the banner, Escape on a first visit, and scrolling do **not** record consent. Escape on a later reopen only closes the dialog.
- Preference: cookie `cybercon_consent` + `localStorage` `cybercon-consent-v2` (JSON: analytics, marketing, source, ts, version 2). 12-month expiry. Keys in `src/lib/consent.ts`. Runtime is `ConsentRuntime.astro` (before any tag).
- Legacy `cybercon-consent-v1` = `accept` migrates to analytics on / marketing off and the banner is shown again. `decline` migrates to both off. Do not treat v1 as a final choice for the new categories.
- Google Consent Mode v2 defaults to denied. Analytics consent grants `analytics_storage` only. Marketing consent grants `ad_storage`, `ad_user_data`, and `ad_personalization`. `Analytics.astro` loads gtag.js only after analytics is on. `ApolloTracker.astro` loads only after marketing is on. Withdrawing deletes `_ga`, `_ga_*`, attribution storage, and Apollo local storage (`apolloAnonId`, `liveIntentData`, `*_eventQueue`, `*_canTrack`).
- Global Privacy Control (`navigator.globalPrivacyControl` or `Sec-GPC: 1` → cookie `cybercon_gpc`) rejects both categories with no click and shows “Privacy signal honored” instead of the banner. A stored version-2 banner choice still wins. Publish `public/.well-known/gpc.json`. Prerendered HTML is a static asset, so Astro middleware does not see it. `scripts/vite-gpc-cookie.mjs` stamps `cybercon_gpc` on those Worker responses. Do not remove that plugin.
- Consent events go to `POST /api/consent/` (hashed random visitor id, choices, version, source `banner` or `gpc`). No IP, name, or email is stored. Same-origin only, with Cache API daily caps on IP, visitor hash, and global volume (`src/lib/consent-rate-limit.ts`). D1 binding `CONSENT_DB` is the database `cybercon-consent-log` (id in `wrangler.jsonc`). Schema is `migrations/0001_consent_events.sql`.
- Chat (`ChatWidget.astro`): no transcript, identifier, or third-party request before the widget opens. Show the AI notice and require Start chat before the first message. Do not write `cybercon_chat_agent` / `cybercon_chat_locale` before open.
- Do not add marketing/analytics scripts that fire before `cybercon:consent` grants that category.
- If using Cloudflare Zaraz tools: assign each tool to an analytics or marketing purpose. The runtime calls `zaraz.consent.set` when purpose names match; otherwise `setAll` only when both categories are on. Unassigned Zaraz tools skip consent — always assign them. No Zaraz loader is embedded in this repo.
- Policy copy: `src/data/privacy.ts` must stay aligned with the banner, chat, and GPC behavior.
- When fixing a new Cookiebot / GDPR / ePrivacy / GPC audit finding, update this section in the same PR.

## Commercial trust & positioning non-negotiables

These came out of the commercial-readiness overhaul (fake-success forms, thin local pages, unauthenticated health data, overclaiming CTAs). Follow them on every related change.

**Full playbook (priority order, anti-patterns, ship checklist):** `.cursor/skills/commercial-web-readiness/SKILL.md` (rule: `.cursor/rules/commercial-web-readiness.mdc`). Use that skill for feature marketing / conversion work; keep the bullets below as the short Cybercon-specific anchors.

- **Lead delivery never returns `ok` without a configured production sink.** `src/lib/lead-delivery.ts` must return `503` (`"Lead delivery is temporarily unavailable"`) when neither Attio nor Web3Forms is configured. Console-only "delivery" (`[lead-delivery][dev]`) is allowed **only** under `import.meta.env.DEV` (local `astro dev`) — never in a deployed Worker. Both `/api/assessment` and `/api/contact` go through this shared path; do not reintroduce a route-local fallback that logs and returns `{ ok: true }`.
- **Case studies built on the founder's pre-Cybercon career must use `storyAttribution: 'founder-leadership'`** (see `src/data/customer-stories.ts` / blog frontmatter) and must not claim the results as Cybercon Solutions customer delivery. Present them as the founder's leadership experience, not a Cybercon engagement.
- **Homepage leads with managed IT + cybersecurity as pillars**, not ten equal service tiles. AI/cloud/consulting services stay real and linked, but the primary above-the-fold narrative is "managed IT + security as the baseline" — do not flatten it back into a uniform services grid as the first thing visitors see.
- **Homepage “Latest insights”** (`LatestPosts.astro`, after Evidence / before FitCoverage): build-time from `getLatestInsightPosts` — exclude drafts, future `pubDate`, and case studies (`customerIndustry`). **No dates on homepage cards** (dates stay on the blog index and posts). Text-only cards with the post title as the link. If the locale has zero insight posts, hide the section (do not show EN cards under an ES heading). Problem-card secondary links live in `src/data/problem-post-links.ts` (omit when the ES twin is missing).
- **Assessment/CTA copy must not promise an instant cost calculator or number** unless one actually exists on the page. "Get a free IT cost & risk review" (a human review) is fine; "instant quote," "calculate your savings," or similar self-serve-pricing claims are not, unless a real calculator ships with the CTA.
- **LocalBusiness/Organization JSON-LD:** the mailing address (`site.address` in `src/lib/site.ts`) is a Miami Beach PMB and must carry a `description` clarifying no customer visits (see `organizationJsonLd` in `src/lib/seo.ts`); `areaServed` describes the service area (Cooper City, Davie, Broward County, South Florida), not the mailing address's city. New local landing pages (`src/data/local-pages.ts`, `LocalManagedItPage.astro`) must repeat this distinction in visible copy, not just JSON-LD.
- **Public `GET /api/health` stays minimal** (`{ ok, time }` only) — no dependency flags, no secrets exposure. Detailed dependency status lives at `GET /api/health/detail`, gated by `HEALTH_DETAIL_TOKEN` sent only as `Authorization: Bearer`. Do not accept `?token=` (it leaks via logs and Referer). Compare the bearer with `secretsEqual` in `src/lib/security.ts`. Do not add fields to the public route; add them to the detail route instead.
- **Gemini API keys stay out of URLs.** `geminiGenerateUrl` / `geminiHeaders` in `src/lib/security.ts` send `x-goog-api-key`. Do not put `?key=` back on `generativelanguage.googleapis.com` requests. Scrub `key=` before logging provider errors.
- **HTTP security headers** live in `src/lib/security-headers.ts` (origins + non-CSP headers). `npm run sync:security-headers` (first step of `npm run build`) writes non-CSP values into `public/_headers`. After `astro build`, `scripts/csp.mjs` hashes remaining inline `<script>` bodies, builds the enforcing `Content-Security-Policy` (no `script-src 'unsafe-inline'` / `'unsafe-eval'` / bare `https:` / `*`), writes it into `dist/client/_headers` (the full line, including `  Content-Security-Policy: `, must stay ≤2000 chars — Cloudflare counts the line, not the policy value), patches the Worker sentinel so middleware matches, and writes `dist/client/.well-known/csp-policy.txt`. Keep `'wasm-unsafe-eval'` for Pagefind WASM. Prefer `/public/js/*.js` + `<script src>` over `is:inline` / `define:vars` when adding scripts so the hash list stays under the limit. Astro `security.csp` meta tags cannot set `frame-ancestors` on this Cloudflare setup — do not rely on them alone. Required set: `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin`, `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, and enforcing `Content-Security-Policy`. Do not emit `<meta name="generator">`. Do not switch CSP back to `Content-Security-Policy-Report-Only`. The hashed `Content-Security-Policy` line in `dist/client/_headers` stays ≤2000 characters, counting the header name, and includes `report-uri /api/csp-report/; report-to csp` plus `Reporting-Endpoints: csp="/api/csp-report/"`. `script-src` does not list `https://www.google-analytics.com`; gtag loads from `googletagmanager.com`. That host stays on `img-src` and `connect-src`. HTML is served as an asset, so reporting has to be on that `_headers` line; a Worker-only suffix never reaches the browser. The path keeps the trailing slash. `frame-src` allows `https://calendly.com` and omits `https://www.calendly.com` so the report directives fit. `POST /api/csp-report/` is rate-limited, returns 204, and logs directive plus origin/path only (no query string, no client IP). If SSL/TLS → Edge Certificates also sets HSTS, keep the dashboard value identical or disable it so code owns HSTS. A 6-month edge HSTS overwrites the Worker’s 1-year value.
- **Visitor hostnames are public DNS names.** `normalizeDomain` / `isPublicHostname` reject IP literals and `.local`, `.internal`, and `.localhost` names. Site-check follows HTTPS redirects only when the next host is the requested domain or its `www` label. Do not buffer an unbounded fetch body; cap it with `readResponseText`.
- **Header search must escape HTML.** `Header.astro` escapes the typed query and Pagefind titles before `innerHTML`, and result `href`s stay same-origin paths. Do not interpolate the raw query into HTML. Result nodes are created in script, so their color and wrap rules use `:global(...)`. While search is open, the assessment button is hidden so the field does not widen the header.
- **`/client` and `/es/client` fail closed without Auth0.** When `AUTH0_DOMAIN`/`AUTH0_CLIENT_ID`/etc. are not configured, `src/middleware.ts` must return a `503` for `/client/*` and `/es/client/*`, never a fake login page or a client area that silently skips auth. Unauthenticated visitors redirect to `/client/login`. Do **not** invent `/es/client/login|callback|logout` unless those API routes exist and Auth0 + middleware are updated together — callbacks stay on the English `/client/login`, `/client/callback`, and `/client/logout` routes. `/es/client/` is a 1:1 noindex Spanish client area (`src/pages/es/client/index.astro` → `ClientPage` with `locale="es"`).

## Local landing pages (per-city Managed IT)

`/services/managed-it/{cooper-city,davie,broward-county}/` (+ `/es/` mirrors) via `src/components/LocalManagedItPage.astro` + `src/data/local-pages.ts`:

- Each page needs a genuinely distinct H1/lede/local-context section per city — no thin "find & replace the city name" templates. Mention specific local landmarks/character (see existing entries) so the page reads as locally written, not programmatically generated.
- Reuse `t.servicePage.cta` (or `t.hero.cta`) for the assessment CTA label so wording stays consistent sitewide; do not invent a new generic CTA string per city.
- Every page states the mailing-PMB/no-visits distinction near the FAQ or footer area (not just in JSON-LD).
- New cities need non-slash + `.html` **301**s in `public/_redirects` (see the block near other `/services/managed-it/*` rules) and a visible breadcrumb nav (Home → Managed IT → City) in addition to the `breadcrumbs` prop passed to `BaseLayout` for `BreadcrumbList` JSON-LD.

## Email DNS check

The cybersecurity page tool (`#email-auth`, `POST /api/email-auth`, `src/lib/email-auth/`) reads public DNS only.

- DKIM “not found” means none of the selectors we queried published a key. Do not rewrite that as proof the domain has no DKIM.
- Do not send the lookup to a third-party DMARC vendor. The resolver is Cloudflare DNS (`cloudflare-dns.com`).
- Do not claim the score is a penetration test or that publishing the missing records alone stops phishing of real mailboxes.
- The follow-up (`intent: lead`) re-reads DNS and writes the CRM. Check the email-DNS daily cap and `checkFormRateLimits` before either, and increment both only after a successful read. Do not return `{ ok: true }` ahead of those checks.
- This domain’s MTA-STS policy is generated in the Worker (`src/lib/mta-sts-policy.ts`), not proxied from Proton. `MTA_STS_MODE` is `testing` unless it is exactly `enforce`. Testing `max_age` is 86400; enforce is 1209600. MX lines are `mail.protonmail.ch` and `mailsec.protonmail.ch` (the apex MX hosts in the zone export). Response is HTTP 200, `text/plain; charset=utf-8`, `Cache-Control: max-age=300`, CRLF body, no redirect. Any other path on `mta-sts.cybercon-solutions.com` is 404. Do not restore the Proton fetch. `_mta-sts` discovery and TLS-RPT are DNS changes in `docs/security/DNS-EMAIL-REMEDIATION.md`; deploy must not write them. `.txt` stays out of the `run_worker_first` exclusions so the policy path reaches the Worker.

## Published managed IT pricing

Dollar figures for managed IT live only in `src/data/pricing.ts`. Web design packages stay in `src/data/web-design-page.ts`.

- `PRICING_PUBLISHED` defaults to `false` while rates are placeholders. In that state `/pricing/` and `/es/pricing/` render with `noindex, nofollow`, stay out of `sitemap.txt`, and stay out of the header, footer, managed-IT teaser, and cybersecurity / IT consulting “See managed IT pricing” links. Do not put a draft or placeholder banner on the page. This is the one marketing `noindex` exception; do not index placeholder prices.
- Spanish canonical is `/es/pricing/` so `BaseLayout` hreflang keeps working. `/es/precios/` and `/precios/` 301 there.
- The managed IT “what’s included” list keeps `id="included"`. The homepage “See what managed IT includes” link points at `/services/managed-it/#included`.
- Estimator submissions reuse `POST /api/assessment/` (same Turnstile, caps, and lead sink). Do not add a second lead endpoint.
- Flipping `PRICING_PUBLISHED` to `true` is what publishes nav, sitemap, and JSON-LD offers. After that flip, update the curated Pricing bullet in `public/llms.txt` so it links the page. `llms-full.txt` and the chat pricing answer already follow the flag.
- Do not invent response-time, uptime, or certification claims on the pricing page. Unknown commercial terms stay as `CONFIRM` / `TODO` comments in `pricing.ts`.

## Checklist before finishing UI/perf/SEO work

- [ ] No generic repeated link labels (“Learn more”) without topic names
- [ ] Coral/text accents still meet AA on cream and white
- [ ] LCP image has `fetchpriority="high"` and is not lazy-loaded
- [ ] No `video[poster]` competing with a hero LCP `<img>`
- [ ] Hero / service / blog / AI Security preload `type` / `imagesrcset` matches the winning `<picture>` source (AVIF today)
- [ ] New content photo families include 768/960/1280 AVIF + WebP + JPG
- [ ] Chat avatar JPG fallbacks use `*-avatar-160.jpg`, not `*-source.jpg`
- [ ] EN and ES copy/templates updated together when user-facing strings change
- [ ] Titles and meta descriptions pass `npm run seo:lengths` (hard 45–70 / 110–165; no mid-word ellipses)
- [ ] `npm run seo:verify` passes after `npm run build` (no `/es/es/`, no hyphenated X URL, distinct sitemap lastmod, RSS alternates)
- [ ] New/edited marketing copy matches industry-page specificity (no SEO-echo third paragraphs; no theater/deck/demo denial stack; engineer-reply trust line once per surface)
- [ ] ES user-facing strings use Colombian Spanish per skill glossary (`computador`/`celular`/`correo`, `proveedor`, `sin rodeos`, `libro de tácticas`, `stack tecnológico`; security: `incidente de seguridad` / `vacío(s)` / `filtración`; no Spainisms or B2B slang)
- [ ] EN/ES data pairs are one-to-one: no leftover English in ES (`nonprofit`, `copy`, `FAQ`, `introduce`); healthcare *providers* ≠ `proveedores`; HIBP sample `dataClasses` translated for ES
- [ ] New blog posts have matching `src/content/blog/es/<slug>.md` bodies (not English-only under `/es/`)
- [ ] Sitemap entries that have `en-US`/`es-US` also include `x-default` (see `astro.config.mjs` serialize)
- [ ] `/privacy` and `/es/privacy` (no slash) 301 to the slashed canonicals in `_redirects`
- [ ] `/accessibility` and `/es/accessibility` (no slash) 301 to the slashed canonicals; ES `/accesibilidad/` aliases point at `/es/accessibility/`
- [ ] `/terms` and `/es/terms` (no slash) 301 to the slashed canonicals; `/terms-and-conditions/` and ES `/terminos/` aliases point at `/terms/` / `/es/terms/`
- [ ] `/trust` and `/es/trust` (no slash) 301 to the slashed canonicals; ES `/confianza/` aliases point at `/es/trust/`; footer links both locales
- [ ] `public/.well-known/security.txt` is RFC 9116 (Contact, Expires, Canonical, Policy → `/trust/`); `/security.txt` 301s to it; `_headers` serves `text/plain`
- [ ] `node scripts/check-canonical-redirects.mjs` passes: every sitemap URL (including `/es/`) has static non-slash, `.html`, and `index.html` **301**s above the first splat; `/404/`, `/search/`, and `/es/search/` redirect the same way and stay out of the sitemap
- [ ] Legacy `.html` URLs (`/index.html`, `/privacy.html`, `/es/…`, marketing block) 301 (not 307) to trailing-slash canonicals; no leading `/*.html` splat in `_redirects`
- [ ] Retired paths (`/home/`, `/under-construction/`, `/comments/feed/`, `/phone-systems/`) 301 in `_redirects`
- [ ] ES blog index title is localized (not identical to EN `Blog | Cybercon Solutions`)
- [ ] Web design pricing page keeps `OfferCatalog` JSON-LD aligned with visible tiers
- [ ] Zaraz `s.js` still has a browser Cache-Control (dashboard rule or `cf:zaraz-cache`)
- [ ] Analytics and marketing stay off until opted in; Apollo is marketing-only; Consent Mode defaults denied; GPC rejects both unless a version-2 choice exists; consent log stores no IP
- [ ] Lead-capture routes (`/api/assessment`, `/api/contact`) still refuse silent success (503) with no configured sink outside `astro dev`
- [ ] Managed IT prices come from `src/data/pricing.ts`. While `PRICING_PUBLISHED` is false, `/pricing/` and `/es/pricing/` stay noindex and out of the sitemap, nav, and service teasers. Web design prices stay on the web design page.
- [ ] Founder-career case studies still marked `storyAttribution: 'founder-leadership'` and do not claim Cybercon customer delivery
- [ ] Homepage Latest insights (`LatestPosts`) stays after Evidence, omits dates/drafts/future/case studies, and hides when the locale has no insight posts
- [ ] New local landing pages have distinct, non-templated local content per city plus non-slash/`.html` 301s in `_redirects`
- [ ] Public `/api/health` response stays `{ ok, time }` only; `/api/health/detail` accepts only `Authorization: Bearer` and compares it with `secretsEqual`
- [ ] Security headers: non-CSP block synced (`npm run sync:security-headers`); build runs `scripts/csp.mjs`; enforcing CSP has script hashes, no Report-Only, the full `dist/client/_headers` CSP line is ≤2000 characters including the header name, and that line includes `report-uri /api/csp-report/`; CORP is `same-origin`; no generator meta; HSTS is 1-year with `includeSubDomains; preload`
- [ ] Gemini requests use `x-goog-api-key` and do not put the key in the URL
- [ ] Header search escapes the query and titles before `innerHTML`; result links stay same-origin
- [ ] Wordmark `aria-label` includes visible “CYBERCON SOLUTIONS” in both locales (`homeLabel` from Header/Footer)
- [ ] `/es/client/` exists as a 1:1 noindex Spanish client area; Auth0 login/logout stay `/client/login` and `/client/logout`
- [ ] Middleware 503s `/es/client` without Auth0 (Spanish body OK); unauthenticated users go to `/client/login`
- [ ] SiteCheck maps email/domain API errors via `code` or EN+ES strings, not English-only exact match
- [ ] Email DNS check still reports DKIM absence only for the selectors it queried, and still uses Cloudflare DNS rather than a third-party DMARC API
- [ ] `public/sitemap.txt` is one canonical URL per line, matches the XML sitemap locs, and is linked from `robots.txt` as `text/plain`
- [ ] `dist/client/sitemap.xml` exists after build (copy of sitemap-index) and is declared in `robots.txt`
- [ ] Cooper City / Davie / Broward local pages are linked from the footer Areas column (not plain text only)
- [ ] `npm run build` passes (primary validation gate)

## Related files

| Concern | Where |
|--------|--------|
| Coral token | `src/styles/tokens.css` |
| Hero LCP | `src/components/Hero.astro` |
| Hero preload | `src/pages/index.astro`, `src/pages/es/index.astro` |
| Content LCP AVIF + preload | `ServicePage.astro`, `BlogPostPage.astro`, `AiSecurityPage.astro`, `src/lib/blog.ts`, `src/lib/service-editorial.ts` |
| Chat avatars | `src/lib/chat/agents.ts`, `ChatWidget.astro` |
| Services/industries links | `ServicesGrid.astro`, `IndustriesSection.astro`, `src/i18n/{en,es}.ts` |
| Marketing copy / voice | `src/i18n/{en,es}.ts`, `src/data/service-details.ts`, `src/data/industries.ts`, `src/data/services.ts`, `src/lib/markdown-pages.ts` |
| Blog EN/ES bodies | `src/content/blog/`, `src/content/blog/es/`, `src/lib/blog.ts` |
| Homepage Latest insights | `LatestPosts.astro`, `getLatestInsightPosts` in `src/lib/blog.ts`, `src/data/problem-post-links.ts` |
| Global focus / eyebrow | `src/styles/global.css` |
| Zaraz browser cache | `scripts/ensure-zaraz-cache-header.mjs`, deploy.yml |
| Zone cache purge | `scripts/purge-cloudflare-cache.mjs`, deploy.yml, `purge-cache.yml` |
| Retired URL 301s | `public/_redirects`, `scripts/check-canonical-redirects.mjs` |
| Cookie consent / ePrivacy | `CookieBanner.astro`, `ConsentRuntime.astro`, `Analytics.astro`, `ApolloTracker.astro`, `src/lib/consent.ts`, `src/pages/api/consent.ts`, `public/.well-known/gpc.json`, `src/data/privacy.ts` |
| Privacy SEO / sitemap | `PrivacyPage.astro`, `privacyPolicyJsonLd` in `src/lib/seo.ts`, `astro.config.mjs` sitemap serialize, `scripts/write-sitemap-txt.mjs`, `public/sitemap.txt`, `public/robots.txt`, `public/_headers`, `public/_redirects`, `wrangler.jsonc` `html_handling` |
| Lead delivery fail-closed | `src/lib/lead-delivery.ts`, `src/pages/api/assessment.ts`, `src/pages/api/contact.ts`, `src/lib/form-rate-limit.ts` |
| Managed IT pricing | `src/data/pricing.ts`, `src/components/PricingPage.astro`, `scripts/pricing-published.mjs` |
| Local landing pages | `src/data/local-pages.ts`, `src/components/LocalManagedItPage.astro`, `src/pages/services/managed-it/{cooper-city,davie,broward-county}/`, ES mirrors under `src/pages/es/services/managed-it/` |
| Health checks | `src/pages/api/health.ts` (public, minimal), `src/pages/api/health/detail.ts` (authenticated) |
| HTTP security headers | `src/lib/security-headers.ts`, `src/middleware.ts`, `public/_headers`, `scripts/sync-security-headers.mjs`, `scripts/csp.mjs`, `public/js/` |
| Trust Center / security.txt | `src/data/trust.ts`, `TrustPage.astro`, `src/pages/trust/`, `src/pages/es/trust/`, `public/.well-known/security.txt`, `public/_redirects`, `public/_headers` |
| Email DNS check | `src/lib/email-auth/`, `src/pages/api/email-auth.ts`, `EmailAuthCheck.astro`, `#email-auth` on the cybersecurity page |
| Client-area auth fail-closed | `src/middleware.ts`, `src/lib/auth0.ts`, `src/components/ClientPage.astro`, `src/pages/client/`, `src/pages/es/client/` |
| CI smoke checks | `scripts/ci-smoke-checks.mjs`, `.github/workflows/ci.yml` |
| SEO length + verify | `scripts/seo-lengths.mjs`, `scripts/seo-verify.mjs`, `scripts/apply-sitemap-lastmod.mjs`, `scripts/update-lastmod.mjs`, `src/data/lastmod.json` |
