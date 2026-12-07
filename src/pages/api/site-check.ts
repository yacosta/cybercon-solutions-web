import type { APIRoute } from 'astro';
import { runtimeEnv } from '../../lib/env';
import {
  captureSiteCheckLead,
  checkRateLimits,
  fetchBuiltWith,
  fetchLiveEvidence,
  getSampleResult,
  heuristicResult,
  incrementRateLimits,
  normalizeDomain,
  synthesizeWithAi,
} from '../../lib/site-check';
import { verifyTurnstile } from '../../lib/turnstile-verify';
import { httpsWebhookUrl, readJsonBody, sameOriginPost } from '../../lib/security';

export const prerender = false;

function normalizeLocale(value?: string): 'en' | 'es' {
  return value === 'es' ? 'es' : 'en';
}

function normalizeEmail(value?: string): string {
  return (value ?? '').trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOriginPost(request)) {
    return Response.json({ error: 'Cross-site requests are not accepted' }, { status: 403 });
  }

  let body: {
    domain?: string;
    email?: string;
    sample?: boolean;
    turnstileToken?: string;
    locale?: string;
  };

  const parsed = await readJsonBody<typeof body>(request, 8192);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: parsed.status });
  body = parsed.value;

  const locale = normalizeLocale(body.locale);

  if (body.sample === true) {
    return Response.json({ ok: true, result: getSampleResult(locale) });
  }

  const secret = runtimeEnv('TURNSTILE_SECRET_KEY');
  if (secret) {
    const token = body.turnstileToken?.trim() ?? '';
    const ok = await verifyTurnstile(token, clientAddress);
    if (!ok) {
      return Response.json({ error: 'Turnstile verification failed' }, { status: 400 });
    }
  }

  const domain = normalizeDomain(body.domain ?? '');
  if (!domain) {
    return Response.json(
      { error: 'Enter a valid domain (e.g. example.com)', code: 'invalid_domain' },
      { status: 400 },
    );
  }

  const email = normalizeEmail(body.email);
  if (!email || !isValidEmail(email)) {
    return Response.json(
      { error: 'Enter a valid work email', code: 'invalid_email' },
      { status: 400 },
    );
  }

  const limits = await checkRateLimits(clientAddress || 'unknown');
  if (!limits.allowed) {
    return Response.json(
      {
        error: 'limit_reached',
        reason: limits.reason,
        message:
          limits.reason === 'global'
            ? 'We have hit today’s scan budget. Book a free assessment and we will review your site directly.'
            : 'You have reached today’s free scan limit. Book a free assessment and we will go deeper.',
      },
      { status: 429 },
    );
  }

  // Optional n8n (or other) webhook — full pipeline lives there when configured.
  const webhook = httpsWebhookUrl(runtimeEnv('SITE_CHECK_WEBHOOK_URL'));
  if (runtimeEnv('SITE_CHECK_WEBHOOK_URL') && !webhook) {
    console.error('[site-check] webhook URL rejected');
  }
  if (webhook) {
    try {
      const proxied = await fetch(webhook, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ domain, email, clientIp: clientAddress, locale }),
        signal: AbortSignal.timeout(55000),
      });

      if (proxied.status === 429) {
        return Response.json(
          {
            error: 'limit_reached',
            message: 'Scan limit reached. Book a free assessment and we will review your site directly.',
          },
          { status: 429 },
        );
      }

      if (!proxied.ok) {
        console.error('[site-check] webhook failed', proxied.status);
        return Response.json({ error: 'Scan upstream failed' }, { status: 502 });
      }

      const json = (await proxied.json()) as { result?: unknown; ok?: boolean };
      await incrementRateLimits(clientAddress || 'unknown');
      return Response.json({ ok: true, result: json.result ?? json });
    } catch (err) {
      console.error('[site-check] webhook error', err);
      return Response.json({ error: 'Scan upstream unavailable' }, { status: 502 });
    }
  }

  // Native Worker pipeline: live fetch + BuiltWith + AI synthesis (heuristic fallback).
  const [live, builtWith] = await Promise.all([fetchLiveEvidence(domain), fetchBuiltWith(domain)]);

  let result = await synthesizeWithAi(domain, live, builtWith, locale);
  if (!result) {
    result = heuristicResult(domain, live, builtWith, locale);
  }

  // Lead capture before returning results (success criteria #2).
  await captureSiteCheckLead(result, { email, locale, clientIp: clientAddress });
  await incrementRateLimits(clientAddress || 'unknown');

  return Response.json({ ok: true, result });
};
