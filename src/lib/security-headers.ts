/**
 * Single source of truth for HTTP security headers.
 *
 * - Astro middleware applies these to SSR / on-demand responses.
 * - `scripts/sync-security-headers.mjs` writes the same values into
 *   `public/_headers` for prerendered pages and static assets (those paths
 *   skip Astro middleware via the Cloudflare adapter ASSETS fallback).
 *
 * CSP stays Report-Only until a live violation sample is reviewed.
 */

/** HSTS: 1 year + includeSubDomains + preload (preload list minimum). */
export const HSTS_VALUE = 'max-age=31536000; includeSubDomains; preload';

export const X_FRAME_OPTIONS_VALUE = 'SAMEORIGIN';

export const REFERRER_POLICY_VALUE = 'strict-origin-when-cross-origin';

export const PERMISSIONS_POLICY_VALUE =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

export const X_CONTENT_TYPE_OPTIONS_VALUE = 'nosniff';

/**
 * Content-Security-Policy-Report-Only built from origins this site actually loads
 * in the browser. Server-only fetches (Attio, OpenAI, Anthropic, HIBP, BuiltWith,
 * Cloudflare DNS, Web3Forms) are omitted — they never run in the page context.
 *
 * 'unsafe-inline' is required today for Astro inlineStylesheets, component
 * <style>/<script>, is:inline loaders (consent, analytics, Apollo, Turnstile
 * bootstrap, chat, cookie banner, search, WebMCP), and define:vars scripts.
 * Replace with hashes/nonces before flipping to an enforcing CSP.
 */
export const CSP_REPORT_ONLY_VALUE = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
  // Self-hosted @fontsource files (+ data: for any embedded fallbacks).
  "font-src 'self' data:",
  // Hero/service images are first-party; Turnstile + GA/Apollo may paint pixels.
  "img-src 'self' data: blob: https://challenges.cloudflare.com https://www.google-analytics.com https://www.googletagmanager.com https://assets.apollo.io https://d-code.liadm.com",
  // Hero webm + any blob: object URLs.
  "media-src 'self' blob:",
  // Astro/Pagefind workers if spawned from blob URLs.
  "worker-src 'self' blob:",
  // inlineStylesheets: 'always' + every component <style> (+ ConsentRuntime is:inline).
  "style-src 'self' 'unsafe-inline'",
  // Bundled modules + inline/is:inline scripts + third-party loaders below.
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://assets.apollo.io https://d-code.liadm.com",
  // Same-origin /api/* plus analytics, Turnstile siteverify from the widget, Apollo.
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://challenges.cloudflare.com https://*.apollo.io https://aplo-evnt.com",
  // Turnstile challenge iframe; optional Calendly embed when PUBLIC_CALENDAR_URL is set.
  "frame-src 'self' https://challenges.cloudflare.com https://calendly.com https://*.calendly.com",
].join('; ');

/** Headers that apply on every response (HSTS is HTTPS-only — see applySecurityHeaders). */
export const SECURITY_HEADER_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ['X-Frame-Options', X_FRAME_OPTIONS_VALUE],
  ['Referrer-Policy', REFERRER_POLICY_VALUE],
  ['Permissions-Policy', PERMISSIONS_POLICY_VALUE],
  ['X-Content-Type-Options', X_CONTENT_TYPE_OPTIONS_VALUE],
  ['Content-Security-Policy-Report-Only', CSP_REPORT_ONLY_VALUE],
  // Extra hardening kept from prior middleware (not required by securityheaders.com).
  ['X-Permitted-Cross-Domain-Policies', 'none'],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
];

export type ApplySecurityHeadersOptions = {
  /** Set Strict-Transport-Security only for HTTPS responses. */
  https: boolean;
};

/** Mutates `headers` in place with the shared security policy. */
export function applySecurityHeaders(
  headers: Headers,
  options: ApplySecurityHeadersOptions,
): void {
  for (const [name, value] of SECURITY_HEADER_ENTRIES) {
    headers.set(name, value);
  }
  if (options.https) {
    headers.set('Strict-Transport-Security', HSTS_VALUE);
  }
}

/** Cloudflare `_headers` / Pages-style lines for the `/*` catch-all block. */
export function securityHeadersFileLines(): string[] {
  const lines = SECURITY_HEADER_ENTRIES.map(([name, value]) => `  ${name}: ${value}`);
  lines.push(`  Strict-Transport-Security: ${HSTS_VALUE}`);
  return lines;
}
