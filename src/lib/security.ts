import { Buffer } from 'node:buffer';
import { timingSafeEqual } from 'node:crypto';

const encoder = new TextEncoder();

/**
 * Compare two secrets without leaking their contents or length through timing.
 * Both values are hashed to a fixed size first, then compared with Node's
 * constant-time helper (available in `astro dev` and in the Worker via nodejs_compat).
 */
export async function secretsEqual(provided: string, expected: string): Promise<boolean> {
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  return timingSafeEqual(Buffer.from(providedHash), Buffer.from(expectedHash));
}

/**
 * Rejects browser cross-site posts. A missing Origin is allowed so non-browser
 * clients still work; a present Origin must match this host, and
 * `Sec-Fetch-Site: cross-site` is always rejected.
 */
export function sameOriginPost(request: Request): boolean {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export type JsonBodyResult<T> =
  | { ok: true; value: T }
  | { ok: false; status: 400 | 413; error: string };

/** Parse a JSON body only after enforcing a byte cap. */
export async function readJsonBody<T>(
  request: Request,
  maxBytes = 32_768,
): Promise<JsonBodyResult<T>> {
  const declared = request.headers.get('content-length');
  if (declared !== null) {
    const size = Number(declared);
    if (!Number.isInteger(size) || size < 0) {
      return { ok: false, status: 400, error: 'Invalid JSON' };
    }
    if (size > maxBytes) {
      return { ok: false, status: 413, error: 'Request body is too large' };
    }
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON' };
  }
  if (text.length > maxBytes) {
    return { ok: false, status: 413, error: 'Request body is too large' };
  }
  try {
    return { ok: true, value: JSON.parse(text) as T };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON' };
  }
}

export function clip(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

/** Collapse CR/LF so a field cannot break an email subject or header. */
export function singleLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
}

const HOSTNAME_RE =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;
const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/;

/**
 * A hostname we are willing to fetch or resolve on behalf of a visitor.
 * Rejects IP literals and names that are only meaningful on a private network.
 */
export function isPublicHostname(host: string): boolean {
  const name = host.trim().toLowerCase().replace(/\.$/, '');
  if (!name || name.length > 253) return false;
  if (IPV4_RE.test(name) || name.includes(':') || name.includes('%')) return false;
  if (!HOSTNAME_RE.test(name)) return false;
  if (
    name === 'localhost' ||
    name === 'localhost.localdomain' ||
    name === 'metadata.google.internal' ||
    name.endsWith('.localhost') ||
    name.endsWith('.local') ||
    name.endsWith('.internal') ||
    name.endsWith('.localdomain')
  ) {
    return false;
  }
  return true;
}

/** Read at most `maxBytes` of a response body, then cancel the rest. */
export async function readResponseText(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      const room = maxBytes - total;
      const slice = value.byteLength > room ? value.slice(0, room) : value;
      chunks.push(slice);
      total += slice.byteLength;
      if (value.byteLength > room) break;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buf.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(buf);
}

export function redactEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at <= 0) return '[redacted]';
  const domain = email.slice(at + 1).slice(0, 80);
  return domain ? `***@${domain}` : '[redacted]';
}

export function geminiGenerateUrl(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export function geminiHeaders(apiKey: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-goog-api-key': apiKey,
  };
}

/** Drop query-string API keys before anything is written to logs. */
export function scrubSecrets(text: string, max = 400): string {
  return text.replace(/(^|[?&\s])(key=)[^&\s]+/gi, '$1$2[redacted]').slice(0, max);
}

export function httpsWebhookUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (!isPublicHostname(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}
