/**
 * Prerendered HTML is served from the ASSETS binding before Astro middleware.
 * Middleware still sets cybercon_gpc on SSR routes. This plugin stamps the same
 * cookie on the static-asset returns so Sec-GPC reaches the inline consent script.
 *
 * A missing `/.well-known/mta-sts.txt` never becomes an Astro route, so the
 * HTML 404 is chosen inside `handle` before middleware. Answer it first.
 */
export function gpcStaticCookiePlugin() {
  const policyModule = new URL('../src/lib/mta-sts-policy.ts', import.meta.url).href;
  const helper = `
function withGpc(request, response) {
  if (!(response instanceof Response)) return response;
  if (request.headers.get('sec-gpc') !== '1') return response;
  const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
  if (cookies.some((cookie) => cookie.startsWith('cybercon_gpc='))) return response;
  const headers = new Headers(response.headers);
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  headers.append('set-cookie', 'cybercon_gpc=1; Path=/; Max-Age=86400; SameSite=Lax' + secure);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
`;

  const replacements = [
    [
      'export async function handle(request, env, context) {',
      `export async function handle(request, env, context) {
	const mtaStsUrl = new URL(request.url);
	if (mtaStsUrl.hostname === 'mta-sts.cybercon-solutions.com') return mtaStsResponse(mtaStsUrl.pathname, env && env.MTA_STS_MODE);`,
    ],
    ['if (staticAsset) return staticAsset;', 'if (staticAsset) return withGpc(request, staticAsset);'],
    ['if (asset) return asset;', 'if (asset) return withGpc(request, asset);'],
    [
      'return applyCloudflareResponseHeaders(response, setCookieHeaders, cacheProviderEnabled);',
      'return withGpc(request, applyCloudflareResponseHeaders(response, setCookieHeaders, cacheProviderEnabled));',
    ],
  ];

  return {
    name: 'cybercon-gpc-static-cookie',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0];
      if (!path.includes('node_modules/@astrojs/cloudflare/dist/utils/handler.js')) return null;
      if (code.includes('function withGpc(request, response)')) return null;
      let next = `import { mtaStsResponse } from ${JSON.stringify(policyModule)};\n${code}`;
      for (const [from, to] of replacements) {
        if (!next.includes(from)) {
          throw new Error(`gpc cookie plugin: expected snippet missing in ${path}: ${from}`);
        }
        next = next.replace(from, to);
      }
      return { code: `${next}\n${helper}`, map: null };
    },
  };
}
