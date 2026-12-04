import type { EmailAuthLocale, LetterGrade, Severity } from './types';

export function gradeLabel(locale: EmailAuthLocale, grade: LetterGrade): string {
  const labels =
    locale === 'es'
      ? { A: 'Sólida', B: 'Buena', C: 'Regular', D: 'Débil', F: 'Expuesta' }
      : { A: 'Strong', B: 'Good', C: 'Fair', D: 'Weak', F: 'Exposed' };
  return labels[grade];
}

export function severityLabel(locale: EmailAuthLocale, severity: Severity): string {
  if (locale === 'es') {
    return { critical: 'Crítica', high: 'Alta', medium: 'Media', low: 'Baja' }[severity];
  }
  return { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' }[severity];
}

export const phrases = {
  en: {
    valid: 'Valid',
    error: 'Error',
    notFound: 'Not found',
    unreadable: 'Unreadable',
    empty: 'None published',
    dnssecOn: 'Enabled',
    dnssecOff: 'Not enabled',
    validated: 'Resolver validated DNSSEC',
    notValidated: 'Resolver did not validate DNSSEC',
    groupOutgoing: 'Outgoing mail',
    groupIncoming: 'Incoming mail',
    dmarcName: 'DMARC',
    spfName: 'SPF',
    dkimName: 'DKIM',
    bimiName: 'BIMI',
    policy: 'Policy',
    reportingOn: 'Aggregate reporting is on',
    reportingOff: 'Aggregate reporting is off',
    lookups: 'DNS lookups',
    selectorsFound: 'Key found at',
    selectorsMiss: 'No key at the selectors we checked',
    bimiLogo: 'Logo URL is published',
    bimiNoLogo: 'Record has no logo URL',
    mtaMode: 'Policy mode',
    mtaFetchFail: 'DNS record exists, and the policy file did not load',
    tlsRua: 'Reports go to',
  },
  es: {
    valid: 'Válido',
    error: 'Error',
    notFound: 'No encontrado',
    unreadable: 'Sin lectura',
    empty: 'Nada publicado',
    dnssecOn: 'Activo',
    dnssecOff: 'No activo',
    validated: 'El resolver validó DNSSEC',
    notValidated: 'El resolver no validó DNSSEC',
    groupOutgoing: 'Correo saliente',
    groupIncoming: 'Correo entrante',
    dmarcName: 'DMARC',
    spfName: 'SPF',
    dkimName: 'DKIM',
    bimiName: 'BIMI',
    policy: 'Política',
    reportingOn: 'Los informes agregados están activos',
    reportingOff: 'Los informes agregados están apagados',
    lookups: 'Consultas DNS',
    selectorsFound: 'Clave encontrada en',
    selectorsMiss: 'No hay clave en los selectores que consultamos',
    bimiLogo: 'Hay una URL de logo publicada',
    bimiNoLogo: 'El registro no trae URL de logo',
    mtaMode: 'Modo de la política',
    mtaFetchFail: 'El registro DNS existe y el archivo de política no cargó',
    tlsRua: 'Los informes van a',
  },
} as const;
