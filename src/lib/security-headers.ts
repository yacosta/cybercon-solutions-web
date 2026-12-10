/**
 * Single source of truth for HTTP security headers.
 *
 * - Astro middleware applies these to SSR / on-demand responses.
 * - `scripts/sync-security-headers.mjs` writes the non-CSP values into
 *   `public/_headers` for prerendered pages and static assets (those paths
 *   skip Astro middleware via the Cloudflare adapter ASSETS fallback).
 * - `scripts/csp.mjs` (after `astro build`) hashes remaining inline scripts,
 *   builds the enforcing Content-Security-Policy, writes it into
 *   `dist/client/_headers`, and replaces `CSP_POLICY_SENTINEL` inside the
 *   Worker bundle so middleware serves the same policy.
 *
 * Astro 7 `security.csp` only emits a `<meta http-equiv>` for prerendered
 * pages on Cloudflare (adapter has no experimentalStaticHeaders). Meta CSP
 * cannot set `frame-ancestors`, so we keep an HTTP header via this pipeline.
 */

/** HSTS: 1 year + includeSubDomains + preload (preload list minimum). */
export const HSTS_VALUE = 'max-age=31536000; includeSubDomains; preload';

export const X_FRAME_OPTIONS_VALUE = 'SAMEORIGIN';

export const REFERRER_POLICY_VALUE = 'strict-origin-when-cross-origin';

export const PERMISSIONS_POLICY_VALUE =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

export const X_CONTENT_TYPE_OPTIONS_VALUE = 'nosniff';

/**
 * Replaced in the dist/server Worker bundle by `scripts/csp.mjs` after the HTML inventory.
 * Keep this exact sentinel string — the post-build step searches for it.
 */
export const CSP_POLICY_SENTINEL = '@@CSP_ENFORCE_VALUE@@';

/** Third-party script hosts loaded in the browser (no wildcards / bare https:). */
export const CSP_SCRIPT_ORIGINS = [
  'https://challenges.cloudflare.com', // Turnstile api.js
  'https://www.googletagmanager.com', // gtag.js loader (after analytics consent)
  'https://assets.apollo.io', // Apollo website tracker (after marketing consent)
  'https://d-code.liadm.com', // LiveIntent, loaded by Apollo when can_track allows
] as const;

/** Image hosts painted by first-party UI or consented third parties. */
export const CSP_IMG_ORIGINS = [
  'https://challenges.cloudflare.com', // Turnstile challenge imagery
  'https://www.google-analytics.com', // GA collect pixel
  'https://www.googletagmanager.com', // GTM/GA pixels
  'https://assets.apollo.io', // Apollo tracker assets
  'https://d-code.liadm.com', // LiveIntent pixels
] as const;

/** XHR/fetch/beacon destinations from page JS (server-only APIs omitted). */
export const CSP_CONNECT_ORIGINS = [
  'https://www.google-analytics.com',
  'https://region1.google-analytics.com',
  'https://analytics.google.com',
  'https://stats.g.doubleclick.net',
  'https://challenges.cloudflare.com', // Turnstile siteverify from the widget
  'https://api.apollo.io', // Apollo tracker API
  'https://app.apollo.io', // Apollo app endpoints used by the tracker
  'https://aplo-evnt.com', // Apollo/LiveIntent event sink
] as const;

/** Iframes: Turnstile challenge + Calendly embed (calendly.com, not www). */
export const CSP_FRAME_ORIGINS = [
  'https://challenges.cloudflare.com',
  'https://calendly.com',
] as const;

/**
 * Build the enforcing Content-Security-Policy.
 * @param scriptHashes sha256-... tokens (with or without surrounding quotes)
 */
export function buildCspPolicy(scriptHashes: readonly string[] = []): string {
  const hashes = [...new Set(scriptHashes)]
    .map((h) => {
      const bare = h.replace(/^'|'$/g, '');
      return bare.startsWith('sha256-') || bare.startsWith('sha384-') || bare.startsWith('sha512-')
        ? `'${bare}'`
        : null;
    })
    .filter((h): h is string => Boolean(h))
    .sort();

  // wasm-unsafe-eval: Pagefind header/search WASM (not unsafe-eval — Observatory-safe).
  const scriptSrc = ["'self'", "'wasm-unsafe-eval'", ...CSP_SCRIPT_ORIGINS, ...hashes].join(' ');

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    // Forms post to same-origin /api/* via fetch; no third-party form actions in the page.
    "form-action 'self'",
    'upgrade-insecure-requests',
    // Self-hosted @fontsource files (+ data: for any embedded fallbacks).
    "font-src 'self' data:",
    `img-src 'self' data: blob: ${CSP_IMG_ORIGINS.join(' ')}`,
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    // inlineStylesheets: 'always' + component <style>; Observatory allows style-src unsafe-inline alone (0).
    "style-src 'self' 'unsafe-inline'",
    `script-src ${scriptSrc}`,
    `connect-src 'self' ${CSP_CONNECT_ORIGINS.join(' ')}`,
    `frame-src 'self' ${CSP_FRAME_ORIGINS.join(' ')}`,
  ].join('; ');
  // Same string is written to dist/client/_headers. HTML is served as an asset,
  // so a Worker-only suffix never reaches the browser.
  return `${directives}${CSP_REPORT_SUFFIX}`;
}

/**
 * Middleware / Worker CSP value.
 * Source and pre-csp builds use the sentinel; `scripts/csp.mjs` rewrites the
 * compiled Worker so production responses carry the hashed policy.
 */
export const CSP_VALUE = CSP_POLICY_SENTINEL;

/**
 * Violation reports. Included in `buildCspPolicy` so asset HTML (`_headers`) and
 * the Worker send the same policy. The path keeps Astro's trailing slash so the
 * POST is not redirected. Cloudflare counts the whole `_headers` line, including
 * `  Content-Security-Policy: `. `https://www.calendly.com` is omitted from
 * frame-src, and the unused analytics script host is omitted from script-src,
 * so that line stays at or under 2000 characters.
 */
export const CSP_REPORT_PATH = '/api/csp-report/';

export const CSP_REPORT_SUFFIX = `; report-uri ${CSP_REPORT_PATH}; report-to csp`;

/** Reporting API group. Separate from Cloudflare's NEL `Report-To` header. */
export const CSP_REPORTING_ENDPOINTS_VALUE = `csp="${CSP_REPORT_PATH}"`;

/**
 * Non-CSP security headers for middleware and `public/_headers`.
 *
 * Content-Security-Policy is applied only via middleware (`applySecurityHeaders`)
 * after `scripts/csp.mjs` replaces `CSP_POLICY_SENTINEL` in the Worker bundle.
 * Cloudflare `_headers` lines are capped at 2000 characters — a hashed
 * script-src policy exceeds that, so CSP must not be written into `_headers`.
 * Pretty HTML URLs already hit the Worker first (`run_worker_first`), so
 * middleware covers production page views.
 */
export const SECURITY_HEADER_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ['X-Frame-Options', X_FRAME_OPTIONS_VALUE],
  ['Referrer-Policy', REFERRER_POLICY_VALUE],
  ['Permissions-Policy', PERMISSIONS_POLICY_VALUE],
  ['X-Content-Type-Options', X_CONTENT_TYPE_OPTIONS_VALUE],
  // Extra hardening (not required by securityheaders.com).
  ['X-Permitted-Cross-Domain-Policies', 'none'],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
  ['Cross-Origin-Resource-Policy', 'same-origin'],
  ['Reporting-Endpoints', CSP_REPORTING_ENDPOINTS_VALUE],
];

export type ApplySecurityHeadersOptions = {
  /** Set Strict-Transport-Security only for HTTPS responses. */
  https: boolean;
};

/** Mutates `headers` in place with the shared security policy + enforcing CSP. */
export function applySecurityHeaders(
  headers: Headers,
  options: ApplySecurityHeadersOptions,
): void {
  for (const [name, value] of SECURITY_HEADER_ENTRIES) {
    headers.set(name, value);
  }
  headers.set('Content-Security-Policy', CSP_VALUE);
  headers.delete('Content-Security-Policy-Report-Only');
  if (options.https) {
    headers.set('Strict-Transport-Security', HSTS_VALUE);
  }
}

/** Cloudflare `_headers` / Pages-style lines for the `/*` catch-all block (no CSP — see above). */
export function securityHeadersFileLines(): string[] {
  const lines = SECURITY_HEADER_ENTRIES.map(([name, value]) => `  ${name}: ${value}`);
  lines.push(`  Strict-Transport-Security: ${HSTS_VALUE}`);
  return lines;
}
