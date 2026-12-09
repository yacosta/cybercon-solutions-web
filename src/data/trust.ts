export type TrustLocale = 'en' | 'es';

export type TrustLink = {
  href: string;
  label: string;
};

export type TrustSection = {
  heading: string;
  body?: string;
  list?: string[];
  after?: string;
  links?: TrustLink[];
  contact?: {
    org: string;
    mailingLabel: string;
    mailing: string;
    emailLabel: string;
    email: string;
    phoneLabel: string;
    phoneDisplay: string;
    phoneHref: string;
    formLabel: string;
    formHref: string;
    formDisplay: string;
  };
};

export const trustContent = {
  en: {
    metaTitle: 'Security and Trust Center | Cybercon Solutions',
    metaDescription:
      'Report vulnerabilities and review live HTTPS, email authentication, privacy, and consent controls on cybercon-solutions.com.',
    title: 'Security and Trust Center',
    eyebrow: 'Trust',
    /** ISO date for JSON-LD dateModified (keep in sync with lastUpdated copy). */
    dateModified: '2026-12-09',
    lastUpdated: 'Last updated: December 9, 2026',
    intro:
      'This page explains how we protect cybercon-solutions.com, how researchers can report a vulnerability, and which security controls are live today. It is not a client service catalog and it does not claim third-party certifications we have not completed.',
    sections: [
      {
        heading: 'Vulnerability disclosure',
        body: 'If you believe you found a security issue on cybercon-solutions.com or a related Cybercon Solutions system we operate, email us before public disclosure. Include the affected URL or host, steps to reproduce, what you observed, and the date and time (with timezone). Do not access customer data, run destructive tests, or spam forms to prove impact.',
        after:
          'We aim to acknowledge reports within one business day and keep you updated while we investigate. Good-faith research that follows these rules is welcome; we do not run a public bug bounty.',
      },
      {
        heading: 'security.txt',
        body: 'Machine-readable contact details for security researchers are published at the canonical RFC 9116 location. The same file is also reachable via /security.txt.',
        links: [
          {
            href: 'https://cybercon-solutions.com/.well-known/security.txt',
            label: 'Open /.well-known/security.txt',
          },
        ],
      },
      {
        heading: 'Website controls',
        list: [
          'HTTPS with HSTS (max-age one year, includeSubDomains, preload-ready).',
          'Enforcing Content-Security-Policy with hashed inline scripts (no script-src unsafe-inline or unsafe-eval); framing, referrer, permissions, and nosniff headers are enforced.',
          'Non-essential analytics and marketing trackers stay off until the visitor opts in. Global Privacy Control rejects both unless this site already has a stored choice on the current consent version.',
          'The client area fails closed (HTTP 503) when Auth0 is not configured — there is no fake login path.',
          'Lead forms and visitor tools share rate limits and reject cross-site state-changing POSTs.',
        ],
      },
      {
        heading: 'Email authentication and DNS',
        body: 'Inbound mail uses Proton Mail. Outbound transactional mail on the send subdomain uses Resend (Amazon SES). Current public signals:',
        list: [
          'DMARC policy is p=reject on the apex domain.',
          'SPF covers Proton Mail and MailerSend includes; Resend authenticates on send.cybercon-solutions.com.',
          'Proton DKIM selectors protonmail, protonmail2, and protonmail3 are published.',
          'MTA-STS policy is served at mta-sts.cybercon-solutions.com in testing mode with the Proton MX hosts.',
          'DNSSEC is enabled (DNSKEY and DS present).',
          '_mta-sts discovery TXT and TLS-RPT are not published yet — those DNS rows are a manual zone change after report mailboxes are confirmed.',
        ],
        links: [
          {
            href: 'https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt',
            label: 'Open the MTA-STS policy file',
          },
          {
            href: '/services/cybersecurity/#email-auth',
            label: 'Run the free email DNS check',
          },
        ],
      },
      {
        heading: 'Privacy, accessibility, and terms',
        body: 'Legal and accessibility statements stay on their own pages and remain indexable.',
        links: [
          { href: '/privacy/', label: 'Privacy & Cookie Policy' },
          { href: '/accessibility/', label: 'Accessibility Statement' },
          { href: '/terms/', label: 'Terms and Conditions' },
        ],
      },
      {
        heading: 'Contact',
        contact: {
          org: 'Cybercon Solutions LLC',
          mailingLabel: 'Mailing address',
          mailing: '407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, FL 33139, United States',
          emailLabel: 'Email',
          email: 'info@cybercon-solutions.com',
          phoneLabel: 'Phone',
          phoneDisplay: '(754) 300-9786',
          phoneHref: 'tel:+1-754-300-9786',
          formLabel: 'Contact form',
          formHref: 'https://cybercon-solutions.com/contact/',
          formDisplay: 'cybercon-solutions.com/contact/',
        },
        after: 'For vulnerability reports, prefer email with “Security report” in the subject line.',
      },
    ] satisfies TrustSection[],
  },
  es: {
    metaTitle: 'Centro de confianza y seguridad | Cybercon Solutions',
    metaDescription:
      'Reporta vulnerabilidades y revisa controles HTTPS, autenticación del correo, privacidad y consentimiento en cybercon-solutions.com.',
    title: 'Centro de confianza y seguridad',
    eyebrow: 'Confianza',
    dateModified: '2026-12-09',
    lastUpdated: 'Última actualización: 9 de diciembre de 2026',
    intro:
      'Esta página explica cómo protegemos cybercon-solutions.com, cómo pueden reportar una vulnerabilidad los investigadores y qué controles de seguridad están activos hoy. No es un catálogo de servicios para clientes y no afirma certificaciones de terceros que no hayamos completado.',
    sections: [
      {
        heading: 'Divulgación de vulnerabilidades',
        body: 'Si crees que encontraste un problema de seguridad en cybercon-solutions.com o en un sistema relacionado que opera Cybercon Solutions, escríbenos antes de divulgarlo en público. Incluye la URL o el host afectado, los pasos para reproducirlo, lo que observaste y la fecha y hora (con zona horaria). No accedas a datos de clientes, no ejecutes pruebas destructivas ni satures formularios para demostrar el impacto.',
        after:
          'Procuramos acusar recibo en un día hábil y mantenerte informado mientras investigamos. La investigación de buena fe que siga estas reglas es bienvenida; no tenemos un programa público de recompensas por errores.',
      },
      {
        heading: 'security.txt',
        body: 'Los datos de contacto legibles por máquina para investigadores de seguridad están publicados en la ubicación canónica de RFC 9116. El mismo archivo también está disponible en /security.txt.',
        links: [
          {
            href: 'https://cybercon-solutions.com/.well-known/security.txt',
            label: 'Abrir /.well-known/security.txt',
          },
        ],
      },
      {
        heading: 'Controles del sitio web',
        list: [
          'HTTPS con HSTS (max-age de un año, includeSubDomains, listo para preload).',
          'Content-Security-Policy se aplica de forma estricta con hashes de scripts en línea (sin unsafe-inline ni unsafe-eval en script-src); se aplican encabezados de framing, referrer, permissions y nosniff.',
          'Los rastreadores no esenciales de analítica y marketing permanecen apagados hasta que el visitante opte por activarlos. Global Privacy Control rechaza ambos salvo que este sitio ya tenga una elección guardada en la versión actual de consentimiento.',
          'El área de clientes falla en cerrado (HTTP 503) cuando Auth0 no está configurado — no hay una ruta de inicio de sesión falsa.',
          'Los formularios de leads y las herramientas para visitantes comparten límites de tasa y rechazan POST que cambien estado desde otros sitios.',
        ],
      },
      {
        heading: 'Autenticación del correo y DNS',
        body: 'El correo entrante usa Proton Mail. El correo transaccional saliente en el subdominio send usa Resend (Amazon SES). Señales públicas actuales:',
        list: [
          'La política DMARC del dominio apex es p=reject.',
          'SPF cubre Proton Mail e includes de MailerSend; Resend se autentica en send.cybercon-solutions.com.',
          'Los selectores DKIM de Proton protonmail, protonmail2 y protonmail3 están publicados.',
          'La política MTA-STS se sirve en mta-sts.cybercon-solutions.com en modo testing con los hosts MX de Proton.',
          'DNSSEC está habilitado (hay DNSKEY y DS).',
          'El TXT de descubrimiento _mta-sts y TLS-RPT aún no están publicados — esas filas DNS son un cambio manual de zona después de confirmar los buzones de informes.',
        ],
        links: [
          {
            href: 'https://mta-sts.cybercon-solutions.com/.well-known/mta-sts.txt',
            label: 'Abrir el archivo de política MTA-STS',
          },
          {
            href: '/es/services/cybersecurity/#email-auth',
            label: 'Ejecutar la revisión gratuita de DNS del correo',
          },
        ],
      },
      {
        heading: 'Privacidad, accesibilidad y términos',
        body: 'Las declaraciones legales y de accesibilidad permanecen en sus propias páginas y siguen indexables.',
        links: [
          { href: '/es/privacy/', label: 'Política de privacidad y cookies' },
          { href: '/es/accessibility/', label: 'Declaración de accesibilidad' },
          { href: '/es/terms/', label: 'Términos y condiciones' },
        ],
      },
      {
        heading: 'Contacto',
        contact: {
          org: 'Cybercon Solutions LLC',
          mailingLabel: 'Dirección de correo postal',
          mailing: '407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, FL 33139, Estados Unidos',
          emailLabel: 'Correo',
          email: 'info@cybercon-solutions.com',
          phoneLabel: 'Teléfono',
          phoneDisplay: '(754) 300-9786',
          phoneHref: 'tel:+1-754-300-9786',
          formLabel: 'Formulario de contacto',
          formHref: 'https://cybercon-solutions.com/es/contact/',
          formDisplay: 'cybercon-solutions.com/es/contact/',
        },
        after: 'Para reportes de vulnerabilidades, preferimos el correo con “Security report” o “Reporte de seguridad” en el asunto.',
      },
    ] satisfies TrustSection[],
  },
} as const;
