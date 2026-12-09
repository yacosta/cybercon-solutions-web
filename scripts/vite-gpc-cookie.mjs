/**
 * Prerendered HTML is served from the ASSETS binding before Astro middleware.
 * The Cloudflare handler is the one place that sees those responses and the
 * SSR responses. It calls finalizeWorkerResponse from src/lib/security-headers.ts
 * so the header policy cannot drift. That function also sets cybercon_gpc when
 * Sec-GPC is 1.
 *
 * A missing `/.well-known/mta-sts.txt` never becomes an Astro route, so the
 * HTML 404 is chosen inside `handle` before middleware. Answer it first.
 */
export function gpcStaticCookiePlugin() {
  const policyModule = new URL('../src/lib/mta-sts-policy.ts', import.meta.url).href;
  const securityModule = new URL('../src/lib/security-headers.ts', import.meta.url).href;

  const replacements = [
    [
      'export async function handle(request, env, context) {',
      `export async function handle(request, env, context) {
	if (isMtaStsPolicyPath(new URL(request.url).pathname)) {
		return finalizeWorkerResponse(request, proxyMtaStsPolicy());
	}`,
    ],
    [
      'if (staticAsset) return staticAsset;',
      'if (staticAsset) return finalizeWorkerResponse(request, staticAsset);',
    ],
    [
      'if (asset) return asset;',
      'if (asset) return finalizeWorkerResponse(request, asset);',
    ],
    [
      'return applyCloudflareResponseHeaders(response, setCookieHeaders, cacheProviderEnabled);',
      'return finalizeWorkerResponse(request, applyCloudflareResponseHeaders(response, setCookieHeaders, cacheProviderEnabled));',
    ],
  ];

  return {
    name: 'cybercon-security-headers',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0];
      if (!path.includes('node_modules/@astrojs/cloudflare/dist/utils/handler.js')) return null;
      if (code.includes('finalizeWorkerResponse')) return null;
      let next = `import { isMtaStsPolicyPath, proxyMtaStsPolicy } from ${JSON.stringify(policyModule)};\nimport { finalizeWorkerResponse } from ${JSON.stringify(securityModule)};\n${code}`;
      for (const [from, to] of replacements) {
        if (!next.includes(from)) {
          throw new Error(`security header plugin: expected snippet missing in ${path}: ${from}`);
        }
        next = next.replace(from, to);
      }
      return { code: next, map: null };
    },
  };
}
