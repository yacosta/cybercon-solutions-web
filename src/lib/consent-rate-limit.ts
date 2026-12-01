import { runtimeEnv } from './env';

const IP_DAILY_LIMIT = 40;
const VISITOR_DAILY_LIMIT = 12;
const GLOBAL_DAILY_LIMIT = 5000;

function utcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function secondsUntilUtcMidnight(): number {
  const now = new Date();
  const tomorrow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(60, Math.floor((tomorrow - now.getTime()) / 1000));
}

function cacheRequest(cacheKey: string): Request {
  return new Request(`https://consent-rate.internal/${cacheKey}`);
}

async function readCount(cacheKey: string): Promise<number> {
  try {
    const match = await caches.default.match(cacheRequest(cacheKey));
    if (!match) return 0;
    const n = Number.parseInt(await match.text(), 10);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

async function writeCount(cacheKey: string, value: number): Promise<void> {
  try {
    const ttl = secondsUntilUtcMidnight();
    await caches.default.put(
      cacheRequest(cacheKey),
      new Response(String(value), {
        headers: {
          'content-type': 'text/plain',
          'cache-control': `public, max-age=${ttl}`,
        },
      }),
    );
  } catch (err) {
    console.warn('[consent] rate-limit cache write failed', err instanceof Error ? err.message : 'unknown');
  }
}

function positiveInt(name: string, fallback: number): number {
  const configured = Number.parseInt(runtimeEnv(name) ?? '', 10);
  return Number.isFinite(configured) && configured > 0 ? configured : fallback;
}

export interface ConsentRateLimitDecision {
  allowed: boolean;
  reason?: 'ip' | 'visitor' | 'global';
}

/**
 * Soft daily caps for POST /api/consent/. The IP is a Cache API key only.
 * It is not written to D1, logged, or returned.
 */
export async function checkConsentRateLimits(
  clientIp: string,
  visitorHash: string,
): Promise<ConsentRateLimitDecision> {
  const day = utcDayKey();
  const ipLimit = positiveInt('CONSENT_IP_DAILY_LIMIT', IP_DAILY_LIMIT);
  const visitorLimit = positiveInt('CONSENT_VISITOR_DAILY_LIMIT', VISITOR_DAILY_LIMIT);
  const globalLimit = positiveInt('CONSENT_GLOBAL_DAILY_LIMIT', GLOBAL_DAILY_LIMIT);
  const ipKey = `ip/${day}/${clientIp || 'unknown'}`;
  const visitorKey = `visitor/${day}/${visitorHash}`;
  const globalKey = `global/${day}`;
  const [ipCount, visitorCount, globalCount] = await Promise.all([
    readCount(ipKey),
    readCount(visitorKey),
    readCount(globalKey),
  ]);
  if (globalCount >= globalLimit) return { allowed: false, reason: 'global' };
  if (ipCount >= ipLimit) return { allowed: false, reason: 'ip' };
  if (visitorCount >= visitorLimit) return { allowed: false, reason: 'visitor' };
  return { allowed: true };
}

export async function incrementConsentRateLimits(clientIp: string, visitorHash: string): Promise<void> {
  const day = utcDayKey();
  const ipKey = `ip/${day}/${clientIp || 'unknown'}`;
  const visitorKey = `visitor/${day}/${visitorHash}`;
  const globalKey = `global/${day}`;
  const [ipCount, visitorCount, globalCount] = await Promise.all([
    readCount(ipKey),
    readCount(visitorKey),
    readCount(globalKey),
  ]);
  await Promise.all([
    writeCount(ipKey, ipCount + 1),
    writeCount(visitorKey, visitorCount + 1),
    writeCount(globalKey, globalCount + 1),
  ]);
}
