/**
 * Compact CSP report handling. Query strings are removed before anything is logged.
 * The rate-limit cache stores an integer counter at a synthetic host, never the
 * report and never a visitor response.
 */

const MAX_REPORTS = 20;

export type CspSummary = {
  directive: string;
  blocked: string;
  document: string;
  disposition: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Drop search and hash so a reported URL cannot carry a token or code. */
export function stripUrlQuery(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.startsWith('/')) {
      const url = new URL(trimmed, 'https://report.invalid');
      return url.pathname;
    }
    const url = new URL(trimmed);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    const query = trimmed.indexOf('?');
    const hash = trimmed.indexOf('#');
    const cuts = [query, hash].filter((index) => index >= 0);
    if (cuts.length === 0) return trimmed;
    return trimmed.slice(0, Math.min(...cuts));
  }
}

function field(record: Record<string, unknown>, names: string[]): string {
  for (const name of names) {
    const value = record[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function summarizeOne(record: Record<string, unknown>): CspSummary {
  const nested = isRecord(record['csp-report'])
    ? record['csp-report']
    : isRecord(record.body)
      ? record.body
      : record;
  return {
    directive: field(nested, ['effective-directive', 'effectiveDirective', 'violated-directive', 'violatedDirective']).slice(0, 80),
    blocked: stripUrlQuery(field(nested, ['blocked-uri', 'blockedURL', 'blocked-url'])).slice(0, 300),
    document: stripUrlQuery(field(nested, ['document-uri', 'documentURL', 'document-url'])).slice(0, 300),
    disposition: field(nested, ['disposition']).slice(0, 40),
  };
}

export function summarizeCspReports(payload: unknown): CspSummary[] {
  const records: Record<string, unknown>[] = [];
  if (Array.isArray(payload)) {
    for (const item of payload.slice(0, MAX_REPORTS)) {
      if (isRecord(item)) records.push(item);
    }
  } else if (isRecord(payload)) {
    records.push(payload);
  }
  return records.map(summarizeOne).filter((item) => item.directive || item.blocked || item.document);
}

export const CSP_REPORT_MAX_BYTES = 10 * 1024;

export async function readLimitedBody(
  request: Request,
  maxBytes = CSP_REPORT_MAX_BYTES,
): Promise<{ ok: true; text: string } | { ok: false; status: 413 }> {
  const declared = request.headers.get('content-length');
  if (declared !== null) {
    const size = Number(declared);
    if (!Number.isInteger(size) || size < 0 || size > maxBytes) {
      return { ok: false, status: 413 };
    }
  }
  const reader = request.body?.getReader();
  if (!reader) return { ok: true, text: '' };
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      return { ok: false, status: 413 };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(bytes) };
}
