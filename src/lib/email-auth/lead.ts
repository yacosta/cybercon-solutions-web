import { attioConfigured, createAssessmentProspect } from '../attio';
import { runtimeEnv } from '../env';
import { redactEmail } from '../security';
import type { EmailAuthReport } from './types';

function nameFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim() || 'Visitor';
  const cleaned = local.replace(/[._+-]+/g, ' ').replace(/\d+/g, ' ').trim();
  if (!cleaned) return 'Website visitor';
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

/** Store a follow-up when the visitor leaves a work email after a scan. */
export async function captureEmailAuthLead(
  report: EmailAuthReport,
  options: { email: string; locale?: string; clientIp?: string },
): Promise<void> {
  const email = options.email.trim().toLowerCase();
  const locale = options.locale === 'es' ? 'es' : 'en';
  const top = report.observations
    .slice(0, 4)
    .map((item) => `${item.severity}: ${item.title}`)
    .join('; ');

  console.log(
    '[email-auth]',
    JSON.stringify({
      domain: report.domain,
      grade: report.grade,
      score: report.score,
      email: redactEmail(email),
    }),
  );

  const accessKey = runtimeEnv('WEB3FORMS_ACCESS_KEY');
  if (accessKey) {
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Email DNS check — ${report.domain} (grade ${report.grade})`,
          from_name: 'Cybercon Solutions Website',
          email,
          domain: report.domain,
          grade: report.grade,
          score: String(report.score),
          summary: report.summary,
        }),
      });
    } catch (err) {
      console.error('[email-auth] web3forms failed', err);
    }
  }

  if (!attioConfigured()) return;

  try {
    const ok = await createAssessmentProspect({
      name: nameFromEmail(email),
      company: report.domain,
      email,
      locale,
      companyDomain: report.domain,
      source: 'cybercon-solutions.com/services/cybersecurity/#email-auth',
      message: [
        `Email DNS check: ${report.grade} (${report.score})`,
        report.summary,
        top ? `Findings: ${top}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
    if (!ok) console.error('[email-auth] attio prospect upsert returned false');
  } catch (err) {
    console.error('[email-auth] attio lead capture failed', err);
  }
}
