import { defineMiddleware, sequence } from 'astro:middleware';
import {
  auth0Configured,
  readSessionToken,
  SESSION_COOKIE,
} from './lib/auth0';
import { getPageMarkdown } from './lib/markdown-pages';
import { runtimeEnv } from './lib/env';
import { MTA_STS_HOST, mtaStsResponse } from './lib/mta-sts-policy';
import { applySecurityHeaders } from './lib/security-headers';

const agentLinkHeader = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/security.txt>; rel="security.txt"',
  '</llms.txt>; rel="service-doc"; type="text/plain"',
  '</auth.md>; rel="service-doc"; type="text/markdown"',
  '</sitemap.xml>; rel="describedby"',
  '</sitemap-index.xml>; rel="describedby"',
  '</sitemap.txt>; rel="describedby"; type="text/plain"',
  '</.well-known/oauth-protected-resource>; rel="oauth-protected-resource"',
  '</.well-known/mcp/server-card.json>; rel="mcp"',
].join(', ');

const markdownMiddleware = defineMiddleware(async (context, next) => {
  const accept = context.request.headers.get('accept') ?? '';
  const mdIndex = accept.indexOf('text/markdown');
  const htmlIndex = accept.indexOf('text/html');
  const prefersMarkdown =
    mdIndex !== -1 && (htmlIndex === -1 || mdIndex < htmlIndex);

  // Client pages stay behind auth. Do not serve a Markdown twin before that check.
  const pathname = context.url.pathname;
  const isClientArea =
    pathname === '/client' ||
    pathname.startsWith('/client/') ||
    pathname === '/es/client' ||
    pathname.startsWith('/es/client/');

  // Also support explicit .md path suffix rewrite handled separately
  if (prefersMarkdown && !isClientArea && context.request.method === 'GET') {
    const md = getPageMarkdown(context.url.pathname);
    if (md) {
      const tokens = Math.ceil(md.length / 4);
      const headers = new Headers({
        'content-type': 'text/markdown; charset=utf-8',
        vary: 'Accept',
        'x-markdown-tokens': String(tokens),
        'cache-control': 'public, max-age=300',
        link: agentLinkHeader,
      });
      applySecurityHeaders(headers, { https: context.url.protocol === 'https:' });
      return new Response(md, { status: 200, headers });
    }
  }

  const response = await next();
  const headers = new Headers(response.headers);
  if (context.request.headers.get('sec-gpc') === '1') {
    const secure = context.url.protocol === 'https:' ? '; Secure' : '';
    headers.append(
      'set-cookie',
      `cybercon_gpc=1; Path=/; Max-Age=86400; SameSite=Lax${secure}`,
    );
  }
  headers.set('vary', mergeVary(headers.get('vary'), 'Accept'));
  if (!headers.has('link')) {
    headers.set('link', agentLinkHeader);
  } else {
    headers.set('link', `${headers.get('link')}, ${agentLinkHeader}`);
  }
  applySecurityHeaders(headers, { https: context.url.protocol === 'https:' });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});

function mergeVary(existing: string | null, value: string): string {
  if (!existing) return value;
  const parts = new Set(existing.split(',').map((s) => s.trim().toLowerCase()));
  parts.add(value.toLowerCase());
  return [...parts].join(', ');
}

function isEnClientPath(pathname: string): boolean {
  return pathname === '/client' || pathname.startsWith('/client/');
}

function isEsClientPath(pathname: string): boolean {
  return pathname === '/es/client' || pathname.startsWith('/es/client/');
}

const authMiddleware = defineMiddleware(async (context, next) => {
  const pathname = context.url.pathname;
  const isEsClient = isEsClientPath(pathname);
  const isClientArea = isEnClientPath(pathname) || isEsClient;

  if (isClientArea) {
    const token = context.cookies.get(SESSION_COOKIE)?.value;
    const user = await readSessionToken(token);
    context.locals.user = user;

    const isPublicClientRoute =
      pathname === '/client/login' ||
      pathname === '/client/callback' ||
      pathname === '/client/logout' ||
      pathname === '/client/login/' ||
      pathname === '/client/callback/' ||
      pathname === '/client/logout/';

    // Fail closed: without Auth0, the portal is unavailable (no placeholder leak).
    if (!auth0Configured()) {
      const body = isEsClient
        ? 'El portal de clientes no está disponible temporalmente.'
        : 'Client portal is temporarily unavailable.';
      return new Response(body, {
        status: 503,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'x-robots-tag': 'noindex',
        },
      });
    }

    if (!user && !isPublicClientRoute) {
      return context.redirect('/client/login');
    }
  }

  return next();
});

const mtaStsMiddleware = defineMiddleware(async (context, next) => {
  // Dev server reaches this. Production returns the same response from the
  // Worker entry before Astro turns a missing asset into the HTML 404 page.
  if (context.url.hostname !== MTA_STS_HOST) return next();
  const response = mtaStsResponse(context.url.pathname, runtimeEnv('MTA_STS_MODE'));
  const headers = new Headers(response.headers);
  applySecurityHeaders(headers, { https: context.url.protocol === 'https:' });
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});

export const onRequest = sequence(mtaStsMiddleware, markdownMiddleware, authMiddleware);

declare namespace App {
  interface Locals {
    user?: import('./lib/auth0').SessionUser | null;
  }
}
