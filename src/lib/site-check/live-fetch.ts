import { isPublicHostname, readResponseText } from '../security';
import type { LiveEvidence } from './types';

const INTERESTING_HEADERS = [
  'server',
  'cf-ray',
  'cf-cache-status',
  'x-amz-cf-id',
  'x-cache',
  'strict-transport-security',
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'content-type',
  'via',
] as const;

function pickHeaders(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of INTERESTING_HEADERS) {
    const value = headers.get(name);
    if (value) out[name] = value;
  }
  return out;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match?.[1]) return null;
  return decodeEntities(match[1].replace(/\s+/g, ' ').trim()).slice(0, 200) || null;
}

function extractMetaDescription(html: string): string | null {
  const match =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const raw = match?.[1]?.replace(/\s+/g, ' ').trim();
  return raw ? decodeEntities(raw).slice(0, 300) : null;
}

function extractCopyrightYear(html: string): string | null {
  const match = html.match(/©\s*(20\d{2})|(?:copyright)\s*(20\d{2})/i);
  return match?.[1] || match?.[2] || null;
}

async function lookupNs(domain: string): Promise<string[]> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=NS`;
    const res = await fetch(url, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { Answer?: { data?: string }[] };
    return (json.Answer ?? [])
      .map((a) => a.data?.replace(/\.$/, '').toLowerCase())
      .filter((d): d is string => Boolean(d))
      .slice(0, 8);
  } catch {
    return [];
  }
}

function allowedRedirect(location: string, current: string, domain: string): string | null {
  try {
    const next = new URL(location, current);
    if (next.protocol !== 'https:') return null;
    const host = next.hostname.toLowerCase();
    if (host !== domain && host !== `www.${domain}`) return null;
    if (!isPublicHostname(host)) return null;
    next.username = '';
    next.password = '';
    return next.toString();
  } catch {
    return null;
  }
}

/** Tier-1 evidence: live homepage headers + HTML snippet + optional NS records. */
export async function fetchLiveEvidence(domain: string): Promise<LiveEvidence> {
  const dnsNs = await lookupNs(domain);
  let target = `https://${domain}/`;

  const fetchHeaders = {
    'user-agent':
      'CyberconSiteCheck/1.0 (+https://cybercon-solutions.com/site-check/; health-check)',
    accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
  };

  try {
    let res = await fetch(target, {
      redirect: 'manual',
      headers: fetchHeaders,
      signal: AbortSignal.timeout(12000),
    });

    // Node's fetch hides manual-redirect responses. Follow once, then keep the
    // body only when the final host is still the domain the visitor asked for.
    if (res.status === 0 || res.type === 'opaqueredirect') {
      res = await fetch(target, {
        redirect: 'follow',
        headers: fetchHeaders,
        signal: AbortSignal.timeout(12000),
      });
      let finalHost = '';
      try {
        finalHost = new URL(res.url).hostname.toLowerCase();
      } catch {
        finalHost = '';
      }
      if (finalHost !== domain && finalHost !== `www.${domain}`) {
        throw new Error('Redirect left the requested host');
      }
      target = res.url || target;
    } else {
      for (let hop = 0; hop < 3; hop += 1) {
        if (res.status < 300 || res.status >= 400) break;
        const next = allowedRedirect(res.headers.get('location') ?? '', target, domain);
        if (!next) break;
        target = next;
        res = await fetch(target, {
          redirect: 'manual',
          headers: fetchHeaders,
          signal: AbortSignal.timeout(12000),
        });
      }
    }

    const headers = pickHeaders(res.headers);
    const htmlSnippet = await readResponseText(res, 8 * 1024);

    const cloudflare =
      Boolean(headers['cf-ray'] || headers['cf-cache-status']) ||
      /cloudflare/i.test(headers.server ?? '') ||
      dnsNs.some((ns) => ns.includes('cloudflare'));
    const cloudfront = Boolean(headers['x-amz-cf-id']) || /cloudfront/i.test(headers.via ?? '');

    // 2xx = content retrieved. Other responses may still yield useful headers (e.g. CF challenge).
    const contentOk = res.status >= 200 && res.status < 300;

    return {
      ok: contentOk,
      finalUrl: res.url || target,
      status: res.status,
      headers,
      htmlSnippet: contentOk ? htmlSnippet : '',
      observed: {
        https: (res.url || target).startsWith('https://'),
        cloudflare,
        cloudfront,
        server: headers.server ?? null,
        title: contentOk ? extractTitle(htmlSnippet) : null,
        metaDescription: contentOk ? extractMetaDescription(htmlSnippet) : null,
        hasHsts: Boolean(headers['strict-transport-security']),
        hasCsp: Boolean(headers['content-security-policy']),
        hasXFrameOptions: Boolean(headers['x-frame-options']),
        copyrightYear: contentOk ? extractCopyrightYear(htmlSnippet) : null,
      },
      dnsNs,
      error: contentOk
        ? undefined
        : `HTTP ${res.status}${cloudflare ? ' (Cloudflare-fronted response)' : ''}`,
    };
  } catch (err) {
    return {
      ok: false,
      finalUrl: null,
      status: null,
      headers: {},
      htmlSnippet: '',
      observed: {
        https: false,
        cloudflare: dnsNs.some((ns) => ns.includes('cloudflare')),
        cloudfront: false,
        server: null,
        title: null,
        metaDescription: null,
        hasHsts: false,
        hasCsp: false,
        hasXFrameOptions: false,
        copyrightYear: null,
      },
      dnsNs,
      error: err instanceof Error ? err.message : 'Live fetch failed',
    };
  }
}
