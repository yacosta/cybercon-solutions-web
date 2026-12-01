/**
 * Cookie consent keys and record shape.
 *
 * Version 2 splits analytics (Google Analytics) from marketing (Apollo.io).
 * The inline runtime in ConsentRuntime.astro reads and writes these keys
 * before paint. Keep the JSON shape in sync with that script.
 *
 * TODO(yezid): create the D1 database `cybercon-consent-log` and replace the
 * placeholder database_id in wrangler.jsonc before a production deploy.
 */
export const CONSENT_VERSION = 2;

/** Current choice. JSON: { v, analytics, marketing, source, ts }. */
export const CONSENT_STORAGE_KEY = 'cybercon-consent-v2';

/** Previous single switch: "accept" | "decline". Read only to migrate. */
export const CONSENT_LEGACY_STORAGE_KEY = 'cybercon-consent-v1';

export const CONSENT_COOKIE_NAME = 'cybercon_consent';

/** Set at the edge when the request carries Sec-GPC: 1. */
export const GPC_COOKIE_NAME = 'cybercon_gpc';

/** Random id hashed by /api/consent/. Never sent to Google or Apollo. */
export const CONSENT_VISITOR_STORAGE_KEY = 'cybercon-consent-vid';

/** First-party campaign memory. Written only after analytics is allowed. */
export const ATTRIBUTION_STORAGE_KEY = 'cybercon-attribution-v1';

/** 12 months. The consent cookie uses the same lifetime. */
export const CONSENT_MAX_AGE_SEC = 60 * 60 * 24 * 365;

export type ConsentSource = 'banner' | 'gpc' | 'migrated';

export type ConsentChoice = {
  v: typeof CONSENT_VERSION;
  analytics: boolean;
  marketing: boolean;
  source: ConsentSource;
  /** Unix milliseconds when the visitor chose, or when a legacy value was read. */
  ts: number;
};
