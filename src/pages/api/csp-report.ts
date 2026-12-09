import type { APIRoute } from 'astro';
import { allowCspReport } from '../../lib/csp-report-rate-limit';
import { readLimitedBody, summarizeCspReports } from '../../lib/csp-report';

export const prerender = false;

function empty(status: number, extra?: HeadersInit): Response {
  return new Response(null, {
    status,
    headers: {
      'cache-control': 'no-store',
      ...Object.fromEntries(new Headers(extra)),
    },
  });
}

/**
 * CSP report sink. Accepts the legacy report-uri object and the Reporting API array.
 * Bodies over 10 KB are rejected. Query strings are stripped before the log line.
 */
const methodNotAllowed = () => empty(405, { allow: 'POST' });

export const GET: APIRoute = methodNotAllowed;
export const PUT: APIRoute = methodNotAllowed;
export const PATCH: APIRoute = methodNotAllowed;
export const DELETE: APIRoute = methodNotAllowed;
export const OPTIONS: APIRoute = methodNotAllowed;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const allowed = await allowCspReport(clientAddress || 'unknown');
  if (!allowed) return empty(429);

  const body = await readLimitedBody(request);
  if (!body.ok) return empty(413);

  let payload: unknown;
  try {
    payload = body.text ? JSON.parse(body.text) : {};
  } catch {
    return empty(400);
  }

  const summaries = summarizeCspReports(payload);
  for (const summary of summaries) {
    console.info('[csp-report]', JSON.stringify(summary));
  }
  return empty(204);
};
