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
  const bool = (k: string) => (typeof a[k] === 'boolean' ? a[k] : undefined);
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
    siteCheckCompleted: bool('siteCheckCompleted'),
    breachCheckCompleted: bool('breachCheckCompleted'),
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
    locale?: string;
    turnstileToken?: string;
    source?: string;
    message?: string;
    phone?: string;
    employees?: string;
    locations?: string;
    challenge?: string;
    serviceInterest?: string;
    currentItModel?: string;
    desiredStart?: string;
    attribution?: unknown;
  };

  const parsed = await readJsonBody<typeof body>(request, 16_384);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: parsed.status });
  body = parsed.value;

  const name = singleLine(clip(body.name, 120));
  const company = singleLine(clip(body.company, 160));
  const email = singleLine(clip(body.email, 254));
  const locale = body.locale === 'es' ? 'es' : 'en';
  const turnstileToken = clip(body.turnstileToken, 2048);
  const source = singleLine(clip(body.source, 300)) || 'https://cybercon-solutions.com/assessment/';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (rawMessage.length > 4000) {
    return Response.json({ error: 'Message too long' }, { status: 400 });
  }
  const message = rawMessage || undefined;
  const phone = singleLine(clip(body.phone, 40)) || undefined;
  const employees = singleLine(clip(body.employees, 40)) || undefined;
  const locations = singleLine(clip(body.locations, 80)) || undefined;
  const challenge = singleLine(clip(body.challenge, 500)) || undefined;
  const serviceInterest = singleLine(clip(body.serviceInterest, 120)) || undefined;
  const currentItModel = singleLine(clip(body.currentItModel, 120)) || undefined;
  const desiredStart = singleLine(clip(body.desiredStart, 80)) || undefined;
  const attribution = parseAttribution(body.attribution);

  if (!name || !company || !email) {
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

  const result = await deliverLead({
    name,
    company,
    email,
    locale,
    source,
    message,
    phone,
    employees,
    locations,
    challenge,
    serviceInterest,
    currentItModel,
    desiredStart,
    attribution,
    emailSubject: source.includes('/pricing')
      ? `Pricing estimate — ${company}`
      : `Assessment request — ${company}`,
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  await incrementFormRateLimits(clientAddress);
  return Response.json({ ok: true });
};
