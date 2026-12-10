/** One sanitized line per violation. Query strings and fragments are dropped. */

const KEYWORD_URI = /^(inline|eval|wasm-eval|wasm-unsafe-eval|data|blob|self|about)$/i;

function safeUrl(value: unknown): string {
  if (typeof value !== 'string') return 'absent';
  const bare = value.trim();
  if (!bare || bare.length > 2000) return 'absent';
  if (KEYWORD_URI.test(bare)) return bare.toLowerCase();
  try {
    const url = new URL(bare);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return 'non-http';
    return `${url.origin}${url.pathname}`.slice(0, 180);
  } catch {
    return 'invalid';
  }
}

function textField(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, 80);
  return trimmed || fallback;
}

function summaryFromFields(fields: Record<string, unknown>): string {
  const directive = textField(
    fields['effective-directive'] ?? fields.effectiveDirective ?? fields['violated-directive'],
    'unknown',
  );
  const disposition = textField(fields.disposition, 'unknown');
  const blocked = safeUrl(fields['blocked-uri'] ?? fields.blockedURL ?? fields.blockedUri);
  const document = safeUrl(
    fields['document-uri'] ?? fields.documentURL ?? fields.documentUri,
  );
  return `${directive} ${disposition} blocked=${blocked} document=${document}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

/**
 * Accept both the legacy `application/csp-report` object and a Reporting API
 * array. Returns at most five lines. Empty when the body has no violation.
 */
export function summarizeCspReports(body: unknown): string[] {
  const lines: string[] = [];

  const legacy = asRecord(body);
  const cspReport = legacy ? asRecord(legacy['csp-report']) : null;
  if (cspReport) lines.push(summaryFromFields(cspReport));

  const reports = Array.isArray(body) ? body : null;
  if (reports) {
    for (const entry of reports) {
      const record = asRecord(entry);
      const fields = record ? asRecord(record.body) ?? record : null;
      if (!fields) continue;
      lines.push(summaryFromFields(fields));
      if (lines.length >= 5) break;
    }
  }

  return lines.slice(0, 5);
}
