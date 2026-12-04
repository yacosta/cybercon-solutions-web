import type { EmailAuthLocale, EmailAuthReport } from './types';
import { gradeLabel, severityLabel } from './messages';

/** Illustrative report. Not a live lookup. */
export function getSampleResult(locale: EmailAuthLocale): EmailAuthReport {
  const es = locale === 'es';
  const grade = 'D' as const;
  return {
    domain: 'example.com',
    checkedAt: '2026-12-04T00:00:00.000Z',
    score: 42,
    grade,
    gradeLabel: gradeLabel(locale, grade),
    summary: es
      ? 'example.com queda en 42 (D, Débil). DMARC está en solo monitoreo. DKIM no apareció en los selectores consultados.'
      : 'example.com scores 42 (D, Weak). DMARC is monitor-only. DKIM was not found at the selectors we checked.',
    sample: true,
    selectorsChecked: ['selector1', 'google', 'protonmail'],
    outgoing: [
      {
        id: 'dmarc',
        name: 'DMARC',
        status: 'warn',
        statusLabel: es ? 'Error' : 'Error',
        summary: es
          ? 'Política: none. Los informes agregados están apagados.'
          : 'Policy: none. Aggregate reporting is off.',
        record: 'v=DMARC1; p=none',
        details: [es ? 'Política: none' : 'Policy: none'],
      },
      {
        id: 'spf',
        name: 'SPF',
        status: 'pass',
        statusLabel: es ? 'Válido' : 'Valid',
        summary: es
          ? 'Consultas DNS: 2/10 (2 en el registro, 0 anidadas). Cierra con ~all.'
          : 'DNS lookups: 2/10 (2 on the record, 0 nested). Ends with ~all.',
        record: 'v=spf1 include:_spf.example.net ~all',
        details: [],
      },
      {
        id: 'dkim',
        name: 'DKIM',
        status: 'fail',
        statusLabel: es ? 'No encontrado' : 'Not found',
        summary: es
          ? 'No hay clave en los selectores que consultamos.'
          : 'No key at the selectors we checked.',
        record: null,
        details: [
          es
            ? 'Selectores consultados: selector1, google, protonmail.'
            : 'Selectors checked: selector1, google, protonmail.',
        ],
      },
      {
        id: 'bimi',
        name: 'BIMI',
        status: 'fail',
        statusLabel: es ? 'No encontrado' : 'Not found',
        summary: es
          ? 'No hay registro BIMI. El logo de la marca no se muestra junto al mensaje.'
          : 'No BIMI record. The brand logo will not show beside the message.',
        record: null,
        details: [],
      },
    ],
    incoming: [
      {
        id: 'mta-sts',
        name: 'MTA-STS',
        status: 'fail',
        statusLabel: es ? 'No encontrado' : 'Not found',
        summary: es
          ? 'No hay política MTA-STS.'
          : 'No MTA-STS policy.',
        record: null,
        details: [],
      },
      {
        id: 'tls-rpt',
        name: 'TLS-RPT',
        status: 'fail',
        statusLabel: es ? 'No encontrado' : 'Not found',
        summary: es ? 'No hay TLS-RPT.' : 'No TLS-RPT.',
        record: null,
        details: [],
      },
    ],
    dns: {
      a: ['203.0.113.10'],
      aaaa: [],
      ns: ['ns1.example.net', 'ns2.example.net'],
      mx: [{ host: 'mail.example.net', priority: 10 }],
      empty: es ? 'Nada publicado' : 'None published',
      dnssec: {
        registrar: false,
        nameservers: false,
        validated: false,
        registrarLabel: es ? 'No activo' : 'Not enabled',
        nameserversLabel: es ? 'No activo' : 'Not enabled',
        validatedLabel: es ? 'El resolver no validó DNSSEC' : 'Resolver did not validate DNSSEC',
      },
    },
    observations: [
      {
        id: 'dmarc-none',
        severity: 'high',
        severityLabel: severityLabel(locale, 'high'),
        title: es ? 'DMARC está en solo monitoreo' : 'DMARC is monitor-only',
        impact: es
          ? 'p=none pide informes y no pide a los receptores que rechacen la suplantación.'
          : 'p=none asks for reports and does not ask receivers to reject spoofed mail.',
        fix: es
          ? 'Alinea los envíos reales y sube la política. No pases a reject el mismo día.'
          : 'Align real senders, then tighten the policy. Do not jump to reject the same day.',
      },
      {
        id: 'dkim-not-found',
        severity: 'high',
        severityLabel: severityLabel(locale, 'high'),
        title: es
          ? 'DKIM no apareció en los selectores consultados'
          : 'DKIM was not found at the selectors we checked',
        impact: es
          ? 'Sin firma alineada, DMARC depende solo de SPF.'
          : 'Without an aligned signature, DMARC depends on SPF alone.',
        fix: es
          ? 'Publica la clave del selector con el que firma tu plataforma de correo.'
          : 'Publish the key for the selector your mail platform signs with.',
      },
    ],
  };
}
