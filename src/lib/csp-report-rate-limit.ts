/**
 * Daily cap for POST /api/csp-report.
 * The Cache API entry is a counter at a synthetic host. It is not the report,
 * not a page, and not a cookie-bearing response.
 */

const IP_DAILY_LIMIT = 120;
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
    console.warn('[csp-report] rate-limit cache write failed', err instanceof Error ? err.message : 'unknown');
  }
}

export async function allowCspReport(clientIp: string): Promise<boolean> {
  const day = utcDayKey();
  const ipKey = `ip/${day}/${clientIp || 'unknown'}`;
  const globalKey = `global/${day}`;
  const [ipCount, globalCount] = await Promise.all([readCount(ipKey), readCount(globalKey)]);
  if (ipCount >= IP_DAILY_LIMIT || globalCount >= GLOBAL_DAILY_LIMIT) return false;
  await Promise.all([writeCount(ipKey, ipCount + 1), writeCount(globalKey, globalCount + 1)]);
  return true;
}
