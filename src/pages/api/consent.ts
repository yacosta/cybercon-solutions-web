import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { checkConsentRateLimits, incrementConsentRateLimits } from '../../lib/consent-rate-limit';

export const prerender = false;

const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ConsentStatement = {
  bind(...values: Array<string | number>): { run(): Promise<unknown> };
  run(): Promise<unknown>;
};

type ConsentDb = {
  prepare(query: string): ConsentStatement;
};

let schemaReady = false;
let purgedOn = '';

const SCHEMA = `CREATE TABLE IF NOT EXISTS consent_events (
  id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  analytics INTEGER NOT NULL,
  marketing INTEGER NOT NULL,
  necessary INTEGER NOT NULL,
  config_version INTEGER NOT NULL,
  source TEXT NOT NULL
)`;

function consentDb(): ConsentDb | null {
  const candidate = (env as Record<string, unknown>).CONSENT_DB;
  if (!candidate || typeof candidate !== 'object') return null;
  if (typeof (candidate as ConsentDb).prepare !== 'function') return null;
  return candidate as ConsentDb;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function json(body: Record<string, unknown>, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

/** Rejects cross-site posts. A missing Origin is allowed; same-host Origin is required when present. */
function sameOrigin(request: Request): boolean {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/**
 * Records a consent event. The stored row has a hashed random visitor id,
 * timestamp, category choices, config version, and source. No IP, name, or email.
 * The caller IP is used only as a Cache API rate-limit key and is not stored.
 */
export const POST: APIRoute = async ({ request, clientAddress }) => {
  let body: {
    visitorId?: unknown;
    analytics?: unknown;
    marketing?: unknown;
    version?: unknown;
    source?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : '';
  const source = body.source === 'gpc' ? 'gpc' : body.source === 'banner' ? 'banner' : '';
  const version = typeof body.version === 'number' ? body.version : Number.NaN;
  if (!UUID_RE.test(visitorId) || (source !== 'banner' && source !== 'gpc')) {
    return json({ ok: false, error: 'Invalid consent event' }, 400);
  }
  if (!Number.isInteger(version) || version < 2 || version > 99) {
    return json({ ok: false, error: 'Invalid consent event' }, 400);
  }
  if (typeof body.analytics !== 'boolean' || typeof body.marketing !== 'boolean') {
    return json({ ok: false, error: 'Invalid consent event' }, 400);
  }
  if (!sameOrigin(request)) {
    return json({ ok: false, error: 'Cross-site consent events are not accepted' }, 403);
  }

  const db = consentDb();
  if (!db) {
    return json({ ok: false, error: 'Consent log is not configured' }, 503);
  }

  const visitorHash = await sha256Hex(visitorId);
  const rate = await checkConsentRateLimits(clientAddress || 'unknown', visitorHash);
  if (!rate.allowed) {
    return json({ ok: false, error: 'Too many consent events' }, 429);
  }

  const id = crypto.randomUUID();
  const recordedAt = new Date().toISOString();
  const cutoff = new Date(Date.now() - MAX_AGE_MS).toISOString();
  const day = recordedAt.slice(0, 10);

  try {
    if (!schemaReady) {
      await db.prepare(SCHEMA).run();
      schemaReady = true;
    }
    await db
      .prepare(
        `INSERT INTO consent_events
          (id, visitor_hash, recorded_at, analytics, marketing, necessary, config_version, source)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      )
      .bind(id, visitorHash, recordedAt, body.analytics ? 1 : 0, body.marketing ? 1 : 0, version, source)
      .run();
  } catch (err) {
    console.error('[consent-log] write failed', err instanceof Error ? err.message : 'unknown');
    return json({ ok: false, error: 'Consent log is unavailable' }, 503);
  }

  if (purgedOn !== day) {
    try {
      await db.prepare(`DELETE FROM consent_events WHERE recorded_at < ?`).bind(cutoff).run();
      purgedOn = day;
    } catch (err) {
      console.error('[consent-log] retention failed', err instanceof Error ? err.message : 'unknown');
    }
  }

  await incrementConsentRateLimits(clientAddress || 'unknown', visitorHash);
  return json({ ok: true, id }, 200);
};
