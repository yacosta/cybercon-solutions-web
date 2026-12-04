import type { APIRoute } from 'astro';
import { isValidEmail, normalizeEmail } from '../../lib/breach-check';
import { runtimeEnv } from '../../lib/env';
import {
  analyzeDomain,
  captureEmailAuthLead,
  checkRateLimits,
  getSampleResult,
  incrementRateLimits,
  sanitizeSelectors,
} from '../../lib/email-auth';
import { normalizeDomain } from '../../lib/site-check';
import { verifyTurnstile } from '../../lib/turnstile-verify';

export const prerender = false;

function normalizeLocale(value?: string): 'en' | 'es' {
  return value === 'es' ? 'es' : 'en';
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let body: {
    domain?: string;
    email?: string;
    selectors?: string[];
    sample?: boolean;
    intent?: string;
    turnstileToken?: string;
    locale?: string;
  };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON', code: 'invalid_json' }, { status: 400 });
  }

  const locale = normalizeLocale(body.locale);

  if (body.sample === true && body.intent !== 'lead') {
    return Response.json({ ok: true, result: getSampleResult(locale) });
  }

  const secret = runtimeEnv('TURNSTILE_SECRET_KEY');
  if (secret) {
    const token = body.turnstileToken?.trim() ?? '';
    const ok = await verifyTurnstile(token, clientAddress);
    if (!ok) {
      return Response.json(
        { error: 'Turnstile verification failed', code: 'turnstile' },
        { status: 400 },
      );
    }
  }

  const domain = normalizeDomain(body.domain ?? '');
  if (!domain) {
    return Response.json(
      { error: 'Enter a valid domain (e.g. example.com)', code: 'invalid_domain' },
      { status: 400 },
    );
  }

  const selectors = sanitizeSelectors(Array.isArray(body.selectors) ? body.selectors : []);

  if (body.intent === 'lead') {
    const email = normalizeEmail(body.email);
    if (!email || !isValidEmail(email)) {
      return Response.json(
        { error: 'Enter a valid work email', code: 'invalid_email' },
        { status: 400 },
      );
    }
    const report = await analyzeDomain(domain, locale, selectors);
    if (!report) {
      return Response.json(
        { error: 'DNS lookup failed', code: 'upstream' },
        { status: 502 },
      );
    }
    await captureEmailAuthLead(report, { email, locale, clientIp: clientAddress });
    return Response.json({ ok: true });
  }

  const limits = await checkRateLimits(clientAddress || 'unknown');
  if (!limits.allowed) {
    return Response.json(
      {
        error: 'limit_reached',
        code: limits.reason === 'global' ? 'limit_global' : 'limit_ip',
        reason: limits.reason,
      },
      { status: 429 },
    );
  }

  const report = await analyzeDomain(domain, locale, selectors);
  if (!report) {
    return Response.json({ error: 'DNS lookup failed', code: 'upstream' }, { status: 502 });
  }

  await incrementRateLimits(clientAddress || 'unknown');
  return Response.json({ ok: true, result: report });
};
