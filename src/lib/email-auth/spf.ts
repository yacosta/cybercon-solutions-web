import { answersOf, queryTxt, type DnsResponse } from './dns';

export type SpfQualifier = 'fail' | 'softfail' | 'neutral' | 'pass' | 'none';

export interface SpfIssue {
  code: 'void_include' | 'lookup_limit' | 'multiple' | 'dns_error';
  target?: string;
}

export interface SpfWalk {
  record: string | null;
  lookupCount: number;
  nestedLookups: number;
  qualifier: SpfQualifier;
  issues: SpfIssue[];
  /** `error` means the apex TXT lookup failed. `missing` means the name answered with no SPF. */
  availability: 'ok' | 'missing' | 'error' | 'multiple';
}

const LOOKUP_NAMES = new Set(['include', 'a', 'mx', 'ptr', 'exists', 'redirect']);

interface Token {
  qualifier: string;
  name: string;
  value: string;
}

function tokenize(record: string): Token[] {
  const parts = record.trim().split(/\s+/).slice(1);
  return parts.map((part) => {
    let qualifier = '+';
    let body = part;
    if (part.length > 1 && '+~-?'.includes(part[0])) {
      qualifier = part[0];
      body = part.slice(1);
    }
    const splitAt = body.indexOf(':') >= 0 ? body.indexOf(':') : body.indexOf('=');
    if (splitAt === -1) return { qualifier, name: body.toLowerCase(), value: '' };
    return {
      qualifier,
      name: body.slice(0, splitAt).toLowerCase(),
      value: body.slice(splitAt + 1),
    };
  });
}

function qualifierOf(token: string): SpfQualifier {
  if (token === '-') return 'fail';
  if (token === '~') return 'softfail';
  if (token === '?') return 'neutral';
  if (token === '+') return 'pass';
  return 'none';
}

function spfRecords(response: DnsResponse): string[] {
  return answersOf(response, 'TXT').filter((row) => row.toLowerCase().startsWith('v=spf1'));
}

/**
 * Walk SPF includes far enough to count DNS lookups and void includes.
 * Stops at 10 lookups. Does not resolve `a` / `mx` targets beyond the count.
 */
export async function walkSpf(domain: string): Promise<SpfWalk> {
  const issues: SpfIssue[] = [];
  const seen = new Set<string>();
  let lookups = 0;
  let nested = 0;
  let qualifier: SpfQualifier = 'none';

  async function evalRecord(record: string, depth: number, isNested: boolean): Promise<void> {
    if (depth > 5) return;
    for (const token of tokenize(record)) {
      if (token.name === 'all') {
        qualifier = qualifierOf(token.qualifier);
        continue;
      }
      if (!LOOKUP_NAMES.has(token.name)) continue;
      if (lookups >= 10) {
        issues.push({ code: 'lookup_limit' });
        return;
      }
      lookups += 1;
      if (isNested) nested += 1;
      if (token.name !== 'include' && token.name !== 'redirect') continue;
      const target = token.value.trim().toLowerCase().replace(/\.$/, '');
      if (!target || seen.has(target)) {
        if (!target) issues.push({ code: 'void_include', target: token.name });
        continue;
      }
      seen.add(target);
      const txt = await queryTxt(target);
      if (!txt.ok || txt.status === 2) {
        issues.push({ code: 'dns_error', target });
        continue;
      }
      const nestedSpf = spfRecords(txt);
      if (nestedSpf.length === 0) {
        issues.push({ code: 'void_include', target });
        continue;
      }
      if (nestedSpf.length > 1) {
        issues.push({ code: 'multiple', target });
        continue;
      }
      await evalRecord(nestedSpf[0], depth + 1, true);
    }
  }

  const root = await queryTxt(domain);
  if (!root.ok || root.status === 2) {
    return {
      record: null,
      lookupCount: 0,
      nestedLookups: 0,
      qualifier: 'none',
      issues,
      availability: 'error',
    };
  }
  const records = spfRecords(root);
  if (records.length === 0) {
    return {
      record: null,
      lookupCount: 0,
      nestedLookups: 0,
      qualifier: 'none',
      issues,
      availability: 'missing',
    };
  }
  if (records.length > 1) {
    return {
      record: records[0],
      lookupCount: 0,
      nestedLookups: 0,
      qualifier: 'none',
      issues: [{ code: 'multiple', target: domain }],
      availability: 'multiple',
    };
  }

  await evalRecord(records[0], 0, false);
  return {
    record: records[0],
    lookupCount: lookups,
    nestedLookups: nested,
    qualifier,
    issues,
    availability: 'ok',
  };
}
