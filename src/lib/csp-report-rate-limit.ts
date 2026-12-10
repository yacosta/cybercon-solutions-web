import { runtimeEnv } from './env';

const IP_DAILY_LIMIT = 60;
const GLOBAL_DAILY_LIMIT = 2000;

function utcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function secondsUntilUtcMidnight(): number {
  const now = new Date();
  const tomorrow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(60, Math.floor((tomorrow - now.getTime()) / 1000));
}

function cacheRequest(cacheKey: string): Request {
  return new Request(`https://csp-report-rate.internal/${cacheKey}`);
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
    console.warn(
      '[csp-report] rate-limit cache write failed',
      err instanceof Error ? err.message : 'unknown',
    );
  }
}

function positiveInt(name: string, fallback: number): number {
  const configured = Number.parseInt(runtimeEnv(name) ?? '', 10);
  return Number.isFinite(configured) && configured > 0 ? configured : fallback;
}

export interface CspReportRateLimitDecision {
  allowed: boolean;
  reason?: 'ip' | 'global';
}

/** Soft daily caps for POST /api/csp-report/. The IP is a cache key only. */
export async function checkCspReportRateLimit(clientIp: string): Promise<CspReportRateLimitDecision> {
  const day = utcDayKey();
  const ipLimit = positiveInt('CSP_REPORT_IP_DAILY_LIMIT', IP_DAILY_LIMIT);
  const globalLimit = positiveInt('CSP_REPORT_GLOBAL_DAILY_LIMIT', GLOBAL_DAILY_LIMIT);
  const ipKey = `ip/${day}/${clientIp || 'unknown'}`;
  const globalKey = `global/${day}`;
  const [ipCount, globalCount] = await Promise.all([readCount(ipKey), readCount(globalKey)]);
  if (globalCount >= globalLimit) return { allowed: false, reason: 'global' };
  if (ipCount >= ipLimit) return { allowed: false, reason: 'ip' };
  return { allowed: true };
}

export async function incrementCspReportRateLimit(clientIp: string): Promise<void> {
  const day = utcDayKey();
  const ipKey = `ip/${day}/${clientIp || 'unknown'}`;
  const globalKey = `global/${day}`;
  const [ipCount, globalCount] = await Promise.all([readCount(ipKey), readCount(globalKey)]);
  await Promise.all([writeCount(ipKey, ipCount + 1), writeCount(globalKey, globalCount + 1)]);
}
