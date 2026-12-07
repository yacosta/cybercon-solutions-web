import { defineMiddleware, sequence } from 'astro:middleware';
import {
  auth0Configured,
  readSessionToken,
  SESSION_COOKIE,
} from './lib/auth0';
import { getPageMarkdown } from './lib/markdown-pages';
import { isMtaStsPolicyPath, proxyMtaStsPolicy } from './lib/mta-sts-policy';

const agentLinkHeader = [
  '</.well-known/api-catalog>; rel="api-catalog"',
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
      return new Response(md, {
        status: 200,
        headers: {
          'content-type': 'text/markdown; charset=utf-8',
          'vary': 'Accept',
          'x-markdown-tokens': String(tokens),
          'cache-control': 'public, max-age=300',
          link: agentLinkHeader,
        },
      });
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
  // Security / a11y-friendly baseline headers for Pages
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  headers.set(
    'permissions-policy',
    'geolocation=(), microphone=(), camera=(), payment=(), usb=(), interest-cohort=()',
  );
  headers.set('x-frame-options', 'DENY');
  headers.set('x-permitted-cross-domain-policies', 'none');
  headers.set('cross-origin-opener-policy', 'same-origin');
  if (context.url.protocol === 'https:') {
    // No includeSubDomains and no preload: those need an explicit zone review.
    headers.set('strict-transport-security', 'max-age=15552000');
  }
  // Report-Only CSP — tighten to enforce after live violation review.
  if (!headers.has('content-security-policy-report-only')) {
    headers.set(
      'content-security-policy-report-only',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "style-src 'self' 'unsafe-inline'",
        "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://assets.apollo.io https://d-code.liadm.com https://cdnjs.cloudflare.com",
        "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://challenges.cloudflare.com https://api.web3forms.com https://*.apollo.io https://aplo-evnt.com https://generativelanguage.googleapis.com",
        "frame-src 'self' https://challenges.cloudflare.com https://calendly.com https://*.calendly.com",
        "media-src 'self' blob:",
        "worker-src 'self' blob:",
      ].join('; '),
    );
  }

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

const mtaStsHost = 'mta-sts.cybercon-solutions.com';

const mtaStsMiddleware = defineMiddleware(async (context, next) => {
  // Dev server reaches this. Production returns the same response from the
  // Worker entry before Astro turns a missing asset into the HTML 404 page.
  if (isMtaStsPolicyPath(context.url.pathname)) return proxyMtaStsPolicy();
  if (context.url.hostname !== mtaStsHost) return next();
  return new Response('Not found\n', {
    status: 404,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
});

export const onRequest = sequence(mtaStsMiddleware, markdownMiddleware, authMiddleware);

declare namespace App {
  interface Locals {
    user?: import('./lib/auth0').SessionUser | null;
  }
}
