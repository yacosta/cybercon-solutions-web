const protonMtaStsPolicy = 'https://mta-sts.protonmail.ch/.well-known/mta-sts.txt';

export function isMtaStsPolicyPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/.well-known/mta-sts.txt';
}

/** Proton's live policy. Cached for a day so an MX change does not need a file here. */
export async function proxyMtaStsPolicy(): Promise<Response> {
  const unavailable = () =>
    new Response('MTA-STS policy unavailable\n', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  try {
    const upstream = await fetch(protonMtaStsPolicy, {
      cf: { cacheEverything: true, cacheTtl: 86400 },
    } as RequestInit);
    if (!upstream.ok) return unavailable();
    const body = await upstream.arrayBuffer();
    const text = new TextDecoder().decode(body);
    if (!text.startsWith('version: STSv1')) return unavailable();
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=86400',
        'x-robots-tag': 'noindex',
      },
    });
  } catch {
    return unavailable();
  }
}
