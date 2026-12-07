import type { APIRoute } from 'astro';
import { deliverLead } from '../../lib/lead-delivery';
import type { LeadAttribution } from '../../lib/attio';
import {
  checkFormRateLimits,
  incrementFormRateLimits,
} from '../../lib/form-rate-limit';
import { requireTurnstile } from '../../lib/turnstile-gate';
import { clip, readJsonBody, sameOriginPost, singleLine } from '../../lib/security';

export const prerender = false;

function parseAttribution(raw: unknown): LeadAttribution | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const a = raw as Record<string, unknown>;
  const str = (k: string) => {
    const value = singleLine(clip(a[k], 300));
    return value || undefined;
  };
  const out: LeadAttribution = {
    firstLanding: str('firstLanding'),
    lastLanding: str('lastLanding'),
    referrer: str('referrer'),
    utmSource: str('utmSource'),
    utmMedium: str('utmMedium'),
    utmCampaign: str('utmCampaign'),
    utmContent: str('utmContent'),
    utmTerm: str('utmTerm'),
    cta: str('cta'),
    servicePage: str('servicePage'),
  };
  return Object.values(out).some((v) => v !== undefined) ? out : undefined;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOriginPost(request)) {
    return Response.json({ error: 'Cross-site requests are not accepted' }, { status: 403 });
  }

  let body: {
    name?: string;
    company?: string;
    email?: string;
    message?: string;
    locale?: string;
    turnstileToken?: string;
    attribution?: unknown;
  };

  const parsed = await readJsonBody<typeof body>(request, 16_384);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: parsed.status });
  body = parsed.value;

  const name = singleLine(clip(body.name, 120));
  const company = singleLine(clip(body.company, 160));
  const email = singleLine(clip(body.email, 254));
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length > 4000) {
    return Response.json({ error: 'Message too long' }, { status: 400 });
  }
  const locale = body.locale === 'es' ? 'es' : 'en';
  const turnstileToken = clip(body.turnstileToken, 2048);
  const attribution = parseAttribution(body.attribution);

  if (!name || !email || !message) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Invalid email' }, { status: 400 });
  }

  const rate = await checkFormRateLimits(clientAddress);
  if (!rate.allowed) {
    return Response.json({ error: 'Too many requests. Try again tomorrow.' }, { status: 429 });
  }

  const turnstile = await requireTurnstile(turnstileToken, clientAddress);
  if (!turnstile.ok) {
    return Response.json({ error: turnstile.error }, { status: turnstile.status });
  }

  const companyLabel = company || 'Not specified';
  const result = await deliverLead({
    name,
    company: companyLabel,
    email,
    locale,
    message,
    attribution,
    source: 'https://cybercon-solutions.com/contact/',
    emailSubject: `Contact — ${companyLabel}`,
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  await incrementFormRateLimits(clientAddress);
  return Response.json({ ok: true });
};
