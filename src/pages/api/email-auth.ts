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
import { checkFormRateLimits, incrementFormRateLimits } from '../../lib/form-rate-limit';
import { normalizeDomain } from '../../lib/site-check';
import { verifyTurnstile } from '../../lib/turnstile-verify';
import { readJsonBody, sameOriginPost } from '../../lib/security';

export const prerender = false;

function normalizeLocale(value?: string): 'en' | 'es' {
  return value === 'es' ? 'es' : 'en';
}

function limitResponse(reason?: 'ip' | 'global') {
  return Response.json(
    {
      error: 'limit_reached',
      code: reason === 'global' ? 'limit_global' : 'limit_ip',
      reason,
    },
    { status: 429 },
  );
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOriginPost(request)) {
    return Response.json({ error: 'Cross-site requests are not accepted' }, { status: 403 });
  }

  let body: {
    domain?: string;
    email?: string;
    selectors?: string[];
    sample?: boolean;
    intent?: string;
    turnstileToken?: string;
    locale?: string;
  };

  const parsed = await readJsonBody<typeof body>(request, 8192);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error, code: 'invalid_json' }, { status: parsed.status });
  }
  body = parsed.value;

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

  const clientIp = clientAddress || 'unknown';

  if (body.intent === 'lead') {
    const email = normalizeEmail(body.email);
    if (!email || !isValidEmail(email)) {
      return Response.json(
        { error: 'Enter a valid work email', code: 'invalid_email' },
        { status: 400 },
      );
    }
    const limits = await checkRateLimits(clientIp);
    if (!limits.allowed) return limitResponse(limits.reason);
    const formLimits = await checkFormRateLimits(clientIp);
    if (!formLimits.allowed) return limitResponse(formLimits.reason);

    const report = await analyzeDomain(domain, locale, selectors);
    if (!report) {
      return Response.json(
        { error: 'DNS lookup failed', code: 'upstream' },
        { status: 502 },
      );
    }
    await captureEmailAuthLead(report, { email, locale, clientIp });
    await Promise.all([incrementRateLimits(clientIp), incrementFormRateLimits(clientIp)]);
    return Response.json({ ok: true });
  }

  const limits = await checkRateLimits(clientIp);
  if (!limits.allowed) return limitResponse(limits.reason);

  const report = await analyzeDomain(domain, locale, selectors);
  if (!report) {
    return Response.json({ error: 'DNS lookup failed', code: 'upstream' }, { status: 502 });
  }

  await incrementRateLimits(clientIp);
  return Response.json({ ok: true, result: report });
};
