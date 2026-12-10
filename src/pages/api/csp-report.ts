import type { APIRoute } from 'astro';
import {
  checkCspReportRateLimit,
  incrementCspReportRateLimit,
} from '../../lib/csp-report-rate-limit';
import { summarizeCspReports } from '../../lib/csp-report';
import { readJsonBody } from '../../lib/security';

export const prerender = false;

const MAX_BYTES = 8192;

function empty(status = 204): Response {
  return new Response(null, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

/**
 * Browsers POST violation reports without an Origin, or with Origin: null.
 * Reject only a real cross-site fetch. Do not log the client IP or the raw body.
 */
function acceptsReport(request: Request): boolean {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const origin = request.headers.get('origin');
  if (!origin || origin === 'null') return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = clientAddress || 'unknown';
  const rate = await checkCspReportRateLimit(ip);
  if (!rate.allowed) return empty();
  if (!acceptsReport(request)) return empty();

  const parsed = await readJsonBody<unknown>(request, MAX_BYTES);
  await incrementCspReportRateLimit(ip);
  if (!parsed.ok) return empty(parsed.status === 413 ? 413 : 204);

  const lines = summarizeCspReports(parsed.value);
  if (lines.length > 0) {
    console.info(`[csp-report] ${lines.join(' | ')}`);
  }
  return empty();
};
