/**
 * MTA-STS policy for https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt
 *
 * The MX names match the apex MX records in docs/security/evidence/dns-zone-export.txt
 * (mail.protonmail.ch priority 10, mailsec.protonmail.ch priority 20).
 * RFC 8461: CRLF line endings, text/plain, no redirect.
 * Mode comes from MTA_STS_MODE. Unset or any value other than `enforce` is `testing`.
 */

export const MTA_STS_HOST = 'mta-sts.cybercon-solutions.com';

export const MTA_STS_MX = ['mail.protonmail.ch', 'mailsec.protonmail.ch'] as const;

export type MtaStsMode = 'testing' | 'enforce';

export function isMtaStsPolicyPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/.well-known/mta-sts.txt';
}

export function normalizeMtaStsMode(raw: string | undefined | null): MtaStsMode {
  return raw?.trim().toLowerCase() === 'enforce' ? 'enforce' : 'testing';
}

/** RFC 8461 policy. `enforce` uses a 14-day max_age; `testing` uses one day. */
export function buildMtaStsPolicy(mode: MtaStsMode): string {
  const maxAge = mode === 'enforce' ? 1_209_600 : 86_400;
  const lines = [
    'version: STSv1',
    `mode: ${mode}`,
    ...MTA_STS_MX.map((mx) => `mx: ${mx}`),
    `max_age: ${maxAge}`,
  ];
  return `${lines.join('\r\n')}\r\n`;
}

const textHeaders = {
  'content-type': 'text/plain; charset=utf-8',
  'x-content-type-options': 'nosniff',
  'x-robots-tag': 'noindex',
} as const;

/**
 * Policy file, or 404 for every other path on the MTA-STS host.
 * Never redirects and never asks for credentials.
 * Full security headers are applied by middleware around this response.
 */
export function mtaStsResponse(pathname: string, modeRaw: string | undefined | null): Response {
  if (!isMtaStsPolicyPath(pathname)) {
    return new Response('Not found\r\n', {
      status: 404,
      headers: {
        ...textHeaders,
        'cache-control': 'no-store',
      },
    });
  }
  const mode = normalizeMtaStsMode(modeRaw);
  return new Response(buildMtaStsPolicy(mode), {
    status: 200,
    headers: {
      ...textHeaders,
      'cache-control': 'max-age=300',
    },
  });
}
