/**
 * Published managed IT pricing.
 *
 * All dollar figures are placeholders. Leave PRICING_PUBLISHED false until the
 * owner confirms every CONFIRM / TODO in this file. Flipping it to true is
 * enough to index the pages, add them to the sitemap, and show nav, footer,
 * and service-page links. Web design packages are a separate price list in
 * src/data/web-design-page.ts — do not copy these tiers onto that page.
 *
 * CONFIRM before publish:
 * - fromPrice on every tier (placeholders: 75 / 110 / 150 / 195)
 * - onboarding = one month, waived on 24- and 36-month agreements
 * - minimumUsers = 10
 * - termOptions = 12, 24, 36 months (no extra monthly discount for longer terms)
 * - exit notice length (copy states a notice period without a number of days)
 * - outOfScopeRate (null renders "Quoted upfront")
 * - price-change cap (copy says the adjustment is written in the agreement; no %)
 * - nonprofitDiscountPct = 10, and whether it also reduces the onboarding month
 * - add/remove billing (per user and minimum are published; proration is not)
 * - whether Run's live phone help desk is the site's existing 24/7/365 desk
 * - whether onsite outside Broward County is included (tiers name Broward)
 */

export type PricingLocale = 'en' | 'es';

export type LocaleCopy = { en: string; es: string };

export const PRICING_PUBLISHED = false;

export const PRICING_PATH = {
  en: '/pricing/',
  es: '/es/pricing/',
} as const;

/** Content date for sitemap lastmod. Not the build clock. */
export const PRICING_LAST_REVIEWED = '2026-12-08';

export function pricingPath(locale: string): string {
  return locale === 'es' ? PRICING_PATH.es : PRICING_PATH.en;
}

export function pricingAssessmentHref(locale: string, tierId?: string): string {
  const base = locale === 'es' ? '/es/assessment/' : '/assessment/';
  const params = new URLSearchParams({ source: 'pricing' });
  if (tierId) params.set('tier', tierId);
  return `${base}?${params.toString()}`;
}

export const tiers = [
  {
    id: 'co-managed',
    name: { en: 'Co-Managed', es: 'Co-Administrado' },
    fromPrice: 75, // PLACEHOLDER — CONFIRM
    audience: {
      en: 'You have internal IT and want tools, escalation, and after-hours coverage',
      es: 'Tienes equipo interno de TI y quieres herramientas, una ruta de escalamiento y cobertura fuera de horario',
    },
    includes: [
      {
        en: 'Monitoring and management tools',
        es: 'Herramientas de monitoreo y administración',
      },
      {
        en: 'Escalation path to Cybercon engineers',
        es: 'Ruta de escalamiento a los ingenieros de Cybercon',
      },
      {
        en: 'After-hours coverage',
        es: 'Cobertura fuera del horario laboral',
      },
    ],
    highlighted: false,
  },
  {
    id: 'run',
    name: { en: 'Run', es: 'Run' },
    fromPrice: 110, // PLACEHOLDER — CONFIRM
    audience: {
      en: 'Core managed IT for growing offices',
      es: 'TI administrada esencial para oficinas en crecimiento',
    },
    includes: [
      {
        en: 'Help desk with live phone response',
        es: 'Mesa de ayuda con respuesta telefónica en vivo',
      },
      {
        en: 'Monitoring and patching',
        es: 'Monitoreo y aplicación de parches',
      },
      {
        en: 'Microsoft 365 and Google Workspace administration',
        es: 'Administración de Microsoft 365 y Google Workspace',
      },
      {
        en: 'User onboarding and offboarding',
        es: 'Alta y baja de usuarios',
      },
      {
        en: 'Onsite support in Broward County',
        es: 'Soporte en sitio en el condado de Broward',
      },
      {
        en: 'Baseline endpoint protection (EDR)',
        es: 'Protección base de endpoints (EDR)',
      },
      {
        en: 'Microsoft 365 backup',
        es: 'Copia de seguridad de Microsoft 365',
      },
    ],
    highlighted: false,
  },
  {
    id: 'protect',
    name: { en: 'Protect', es: 'Protect' },
    fromPrice: 150, // PLACEHOLDER — CONFIRM
    audience: {
      en: 'Most offices of 15 to 150 people',
      es: 'La mayoría de oficinas de 15 a 150 personas',
    },
    includes: [
      {
        en: '24/7 SOC monitoring and response',
        es: 'Monitoreo y respuesta del SOC 24/7',
      },
      {
        en: 'Email security',
        es: 'Seguridad del correo',
      },
      {
        en: 'Security awareness training and phishing simulations',
        es: 'Capacitación de concientización y simulaciones de phishing',
      },
      {
        en: 'DNS filtering',
        es: 'Filtrado de DNS',
      },
      {
        en: 'Backup and disaster recovery (BCDR)',
        es: 'Copias de seguridad y recuperación ante desastres (BCDR)',
      },
      {
        en: 'Quarterly business review (QBR)',
        es: 'Revisión trimestral del negocio (QBR)',
      },
    ],
    highlighted: true,
  },
  {
    id: 'plan',
    name: { en: 'Plan', es: 'Plan' },
    fromPrice: 195, // PLACEHOLDER — CONFIRM
    audience: {
      en: 'Regulated and insurance-driven organizations (HIPAA, PCI DSS, GLBA)',
      es: 'Organizaciones reguladas o impulsadas por el seguro (HIPAA, PCI DSS, GLBA)',
    },
    includes: [
      {
        en: 'vCIO and vCISO roadmap and budgeting',
        es: 'Plan estratégico y presupuesto con vCIO y vCISO',
      },
      {
        en: 'Compliance mapping (HIPAA, PCI DSS, GLBA, SOC 2 readiness)',
        es: 'Mapeo de cumplimiento (HIPAA, PCI DSS, GLBA y preparación para SOC 2)',
      },
      {
        en: 'Written security policy pack',
        es: 'Paquete de políticas de seguridad por escrito',
      },
      {
        en: 'Annual risk assessment',
        es: 'Evaluación anual de riesgos',
      },
      {
        en: 'Vulnerability scanning',
        es: 'Análisis de vulnerabilidades',
      },
      {
        en: 'Cyber insurance questionnaire support',
        es: 'Apoyo con el cuestionario del seguro cibernético',
      },
      {
        en: 'Executive reporting',
        es: 'Informes para la dirección',
      },
    ],
    highlighted: false,
  },
] as const;

export type PricingTier = (typeof tiers)[number];
export type PricingTierId = PricingTier['id'];

export const terms = {
  onboarding: {
    en: 'One-time onboarding fee equal to one month of service; waived on 24- and 36-month agreements',
    es: 'Cargo único de incorporación igual a un mes de servicio; se exime en acuerdos de 24 y 36 meses',
  }, // CONFIRM
  minimumUsers: 10, // CONFIRM
  /** Estimator upper bound. Matches the 15–150 person offices these tiers describe. */
  maximumUsers: 150,
  termOptions: [12, 24, 36], // months — CONFIRM
  /** Months on which the onboarding fee is waived. CONFIRM alongside termOptions. */
  onboardingWaivedTerms: [24, 36],
  exitTerms: {
    en: 'Notice period and a documented handover of credentials, documentation, and admin access if you leave',
    es: 'Un período de aviso y un traspaso documentado de credenciales, documentación y accesos de administrador si te vas',
  }, // CONFIRM notice length — do not invent a number of days
  outOfScopeRate: null as number | null, // hourly rate for projects — TODO owner to supply
  notIncluded: [
    {
      en: 'Hardware purchases',
      es: 'Compras de hardware',
    },
    {
      en: 'Software licenses (passed through at cost)',
      es: 'Licencias de software (se trasladan al costo)',
    },
    {
      en: 'New office build-outs',
      es: 'Adecuación de oficinas nuevas',
    },
    {
      en: 'Major projects (quoted separately)',
      es: 'Proyectos grandes (se cotizan por separado)',
    },
  ],
  priceChanges: {
    en: 'Any annual adjustment is stated in your agreement upfront',
    es: 'Cualquier ajuste anual queda escrito en el acuerdo desde el inicio',
  }, // CONFIRM cap — do not invent a percentage
  nonprofitDiscountPct: 10, // CONFIRM
};

export const pricingCopy = {
  metaTitle: {
    en: 'Managed IT Pricing | Cybercon Solutions — Broward FL',
    es: 'Precios de TI administrada | Cybercon — Broward FL',
  },
  metaDescription: {
    en: 'Per-user managed IT pricing for Broward County offices. Starting rates, what is included, and the contract terms other providers leave unpublished.',
    es: 'Precios de TI administrada por usuario en Broward. Tarifas de partida, qué incluye cada nivel y las condiciones que otros proveedores no publican.',
  },
  breadcrumb: { en: 'Pricing', es: 'Precios' },
  navLabel: { en: 'Pricing', es: 'Precios' },
  draftTitle: {
    en: 'Draft pricing — not yet published',
    es: 'Precios en borrador — aún no publicados',
  },
  draftBody: {
    en: 'These figures are placeholders until Cybercon confirms them.',
    es: 'Estas cifras son provisionales hasta que Cybercon las confirme.',
  },
  eyebrow: { en: 'Managed IT', es: 'TI administrada' },
  heroTitle: {
    en: 'Managed IT pricing, published.',
    es: 'Precios de TI administrada, publicados.',
  },
  heroLede: {
    en: 'Per-user pricing, what is included, and the terms other providers bury.',
    es: 'Precio por usuario, qué incluye y las condiciones que otros proveedores dejan en la letra pequeña.',
  },
  mostPopular: { en: 'Most popular', es: 'La más elegida' },
  everythingIn: {
    en: 'Everything in {name}, plus:',
    es: 'Todo lo de {name}, más:',
  },
  cardCta: {
    en: 'Get an exact {name} quote',
    es: 'Cotización exacta de {name}',
  },
  tiersHeading: { en: 'Tiers', es: 'Niveles' },
  finePrintTitle: {
    en: "The numbers most MSPs don't publish",
    es: 'Las cifras que la mayoría de proveedores de TI administrada no publican',
  },
  finePrintLede: {
    en: 'Same terms for every tier. Written here so the agreement is not the first time you see them.',
    es: 'Las mismas condiciones en todos los niveles. Quedan escritas aquí para que el acuerdo no sea la primera vez que las ves.',
  },
  labels: {
    onboarding: { en: 'Onboarding', es: 'Incorporación' },
    minimumUsers: { en: 'Minimum', es: 'Mínimo' },
    terms: { en: 'Agreement length', es: 'Duración del acuerdo' },
    exit: { en: 'If you leave', es: 'Si te vas' },
    outOfScope: { en: 'Out-of-scope work', es: 'Trabajo fuera de alcance' },
    notIncluded: { en: 'Not included', es: 'Qué no incluye' },
    priceChanges: { en: 'Price changes', es: 'Cambios de precio' },
    nonprofit: { en: 'Nonprofits', es: 'Organizaciones sin fines de lucro' },
  },
  minimumUsersValue: {
    en: '{count} users',
    es: '{count} usuarios',
  },
  termMonthsValue: {
    en: '{list} months',
    es: '{list} meses',
  },
  quotedUpfront: { en: 'Quoted upfront', es: 'Se cotiza por escrito antes de empezar' },
  nonprofitValue: {
    en: '{pct}% off the published per-user rate',
    es: '{pct}% de descuento sobre la tarifa publicada por usuario',
  },
  compareHeading: { en: 'Compare tiers', es: 'Compara los niveles' },
  compareCaption: {
    en: 'What each managed IT tier includes',
    es: 'Qué incluye cada nivel de TI administrada',
  },
  capability: { en: 'Capability', es: 'Capacidad' },
  included: { en: 'Included', es: 'Incluido' },
  notInTier: { en: 'Not included', es: 'No incluido' },
  scrollHint: {
    en: 'Scroll sideways to compare every tier.',
    es: 'Desliza hacia el lado para comparar todos los niveles.',
  },
  compareRegion: {
    en: 'Tier comparison table',
    es: 'Tabla de comparación de niveles',
  },
  estimatorHeading: { en: 'Estimate a monthly cost', es: 'Estima el costo mensual' },
  estimatorDisclaimer: {
    en: 'Estimate — your exact quote follows a free review.',
    es: 'Estimado — la cotización exacta sale de una revisión gratuita.',
  },
  usersLabel: { en: 'Number of users', es: 'Número de usuarios' },
  usersSliderLabel: { en: 'Users', es: 'Usuarios' },
  tierLegend: { en: 'Tier', es: 'Nivel' },
  termLegend: { en: 'Agreement length', es: 'Duración del acuerdo' },
  termOption: { en: '{count} months', es: '{count} meses' },
  nonprofitCheck: {
    en: 'Nonprofit organization ({pct}% off)',
    es: 'Organización sin fines de lucro ({pct}% de descuento)',
  },
  monthlyLabel: { en: 'Monthly cost', es: 'Costo mensual' },
  onboardingLabel: { en: 'Onboarding fee', es: 'Cargo de incorporación' },
  waived: { en: 'Waived', es: 'Exenta' },
  firstYearLabel: { en: 'First-year total', es: 'Total del primer año' },
  termEffect: {
    en: 'A 24- or 36-month agreement waives onboarding. It does not change the monthly rate.',
    es: 'Un acuerdo de 24 o 36 meses exime la incorporación. No cambia la tarifa mensual.',
  },
  emailHeading: { en: 'Email me this estimate', es: 'Envíame este estimado por correo' },
  emailLede: {
    en: 'We send the figures above and follow up with the exact quote after a free review.',
    es: 'Enviamos las cifras de arriba y continuamos con la cotización exacta después de una revisión gratuita.',
  },
  emailSubmit: { en: 'Email me this estimate', es: 'Envíame este estimado' },
  thanksTitle: { en: 'Estimate received.', es: 'Estimado recibido.' },
  thanksBody: {
    en: 'We will follow up within one business day with the exact quote.',
    es: 'Te contactamos en un día hábil con la cotización exacta.',
  },
  faqHeading: { en: 'Pricing questions', es: 'Preguntas sobre precios' },
  ctaTitle: {
    en: 'Want the number for your office?',
    es: '¿Quieres la cifra para tu oficina?',
  },
  ctaBody: {
    en: 'The estimate is a starting point. An exact quote follows a free review of your users, stack, and risk.',
    es: 'El estimado es un punto de partida. La cotización exacta sale de una revisión gratuita de tus usuarios, tu stack tecnológico y tu riesgo.',
  },
  exactQuote: { en: 'Get an exact quote', es: 'Pide una cotización exacta' },
  teaserTitle: { en: 'Managed IT pricing', es: 'Precios de TI administrada' },
  teaserLede: {
    en: 'Published starting rates, per user per month.',
    es: 'Tarifas de partida publicadas, por usuario al mes.',
  },
  seeFull: { en: 'See full managed IT pricing', es: 'Ver los precios completos de TI administrada' },
  seePricing: { en: 'See managed IT pricing', es: 'Ver precios de TI administrada' },
} as const;

export function formatUsd(amount: number): string {
  const cents = Math.round(amount * 100);
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatFromPrice(amount: number, locale: PricingLocale): string {
  const money = formatUsd(amount);
  return locale === 'es' ? `Desde ${money} / usuario / mes` : `From ${money} / user / month`;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

export function tierById(id: string): PricingTier | undefined {
  return tiers.find((tier) => tier.id === id);
}

export function defaultTierId(): PricingTierId {
  return tiers.find((tier) => tier.highlighted)?.id ?? tiers[0].id;
}

export type PricingEstimate = {
  users: number;
  tierId: PricingTierId;
  termMonths: number;
  nonprofit: boolean;
  monthly: number;
  /** 0 when the selected term waives onboarding. */
  onboarding: number;
  onboardingWaived: boolean;
  firstYear: number;
};

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function clampUsers(users: number): number {
  if (!Number.isFinite(users)) return terms.minimumUsers;
  return Math.min(terms.maximumUsers, Math.max(terms.minimumUsers, Math.round(users)));
}

export function quoteEstimate(input: {
  users: number;
  tierId: string;
  termMonths: number;
  nonprofit: boolean;
}): PricingEstimate {
  const users = clampUsers(input.users);
  const tier = tierById(input.tierId) ?? tierById(defaultTierId())!;
  const termMonths = terms.termOptions.includes(input.termMonths)
    ? input.termMonths
    : terms.termOptions[0];
  const discount = input.nonprofit ? terms.nonprofitDiscountPct / 100 : 0;
  const monthly = roundCurrency(users * tier.fromPrice * (1 - discount));
  const onboardingWaived = terms.onboardingWaivedTerms.includes(termMonths);
  const onboarding = onboardingWaived ? 0 : monthly;
  const firstYear = roundCurrency(monthly * 12 + onboarding);
  return {
    users,
    tierId: tier.id,
    termMonths,
    nonprofit: input.nonprofit,
    monthly,
    onboarding,
    onboardingWaived,
    firstYear,
  };
}

export function usersBucket(users: number): string {
  const cuts = [25, 50, 100, terms.maximumUsers];
  let start = terms.minimumUsers;
  const count = clampUsers(users);
  for (const end of cuts) {
    if (count <= end) return `${start}-${end}`;
    start = end + 1;
  }
  return `${terms.maximumUsers}+`;
}

export type ComparisonRow = {
  label: LocaleCopy;
  includedIn: readonly boolean[];
};

/** Rows follow tier order. A capability stays included in every later tier. */
export function comparisonRows(): ComparisonRow[] {
  const rows: ComparisonRow[] = [];
  tiers.forEach((tier, tierIndex) => {
    for (const item of tier.includes) {
      rows.push({
        label: item,
        includedIn: tiers.map((_, index) => index >= tierIndex),
      });
    }
  });
  return rows;
}

export type PricingFaq = { question: LocaleCopy; answer: LocaleCopy };

function listAnd(locale: PricingLocale, items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  const conjunction = locale === 'es' ? 'y' : 'and';
  return `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`;
}

export function getPricingFaqs(): PricingFaq[] {
  const termList = terms.termOptions.join(', ');
  const notIncluded = {
    en: listAnd(
      'en',
      terms.notIncluded.map((item) => item.en.charAt(0).toLowerCase() + item.en.slice(1)),
    ),
    es: listAnd(
      'es',
      terms.notIncluded.map((item) => item.es.charAt(0).toLowerCase() + item.es.slice(1)),
    ),
  };
  const coManaged = tiers[0];

  return [
    {
      question: {
        en: 'Do you charge per device?',
        es: '¿Cobran por dispositivo?',
      },
      answer: {
        en: 'These published tiers are priced per user per month, not per device.',
        es: 'Estos niveles publicados se cobran por usuario al mes, no por dispositivo.',
      },
    },
    {
      question: {
        en: 'What happens when we add or remove people?',
        es: '¿Qué pasa cuando sumamos o quitamos personas?',
      },
      answer: {
        // TODO(owner): confirm whether adds and removals are prorated mid-month or applied on the next invoice.
        en: `The monthly price follows the per-user rate for your tier, with a published minimum of ${terms.minimumUsers} users. The agreement states how adds and removals are billed.`,
        es: `El precio mensual sigue la tarifa por usuario de tu nivel, con un mínimo publicado de ${terms.minimumUsers} usuarios. El acuerdo indica cómo se facturan las altas y las bajas.`,
      },
    },
    {
      question: {
        en: 'Is there a setup fee?',
        es: '¿Hay un cargo de instalación?',
      },
      answer: terms.onboarding,
    },
    {
      question: {
        en: "What's not included?",
        es: '¿Qué no está incluido?',
      },
      answer: {
        en: `Not included: ${notIncluded.en}.`,
        es: `No incluye: ${notIncluded.es}.`,
      },
    },
    {
      question: {
        en: 'Can we start with co-managed?',
        es: '¿Podemos empezar con co-administrado?',
      },
      answer: {
        en: `Yes. ${coManaged.name.en} starts at ${formatUsd(coManaged.fromPrice)} per user per month. ${coManaged.audience.en}.`,
        es: `Sí. ${coManaged.name.es} empieza en ${formatUsd(coManaged.fromPrice)} por usuario al mes. ${coManaged.audience.es}.`,
      },
    },
    {
      question: {
        en: 'Do you offer nonprofit pricing?',
        es: '¿Hay precio para organizaciones sin fines de lucro?',
      },
      answer: {
        en: `Yes. Nonprofits receive ${terms.nonprofitDiscountPct}% off the published per-user rate.`,
        es: `Sí. Las organizaciones sin fines de lucro reciben ${terms.nonprofitDiscountPct}% de descuento sobre la tarifa publicada por usuario.`,
      },
    },
    {
      question: {
        en: 'Is there a long-term contract?',
        es: '¿Hay un contrato de largo plazo?',
      },
      answer: {
        en: `Agreements are ${termList} months. ${terms.onboarding.en}. ${terms.exitTerms.en}.`,
        es: `Los acuerdos son de ${termList} meses. ${terms.onboarding.es}. ${terms.exitTerms.es}.`,
      },
    },
    {
      question: {
        en: 'Do you support offices outside Broward?',
        es: '¿Atienden oficinas fuera de Broward?',
      },
      answer: {
        en: 'Remote support, yes. Onsite support on these tiers is in Cooper City, Davie, and Broward County.',
        es: 'El soporte remoto, sí. El soporte en sitio de estos niveles es en Cooper City, Davie y el condado de Broward.',
      },
    },
  ];
}

export function outOfScopeLabel(locale: PricingLocale): string {
  if (terms.outOfScopeRate == null) return pricingCopy.quotedUpfront[locale];
  const money = formatUsd(terms.outOfScopeRate);
  return locale === 'es' ? `${money} por hora` : `${money} per hour`;
}

export function termOptionsLabel(locale: PricingLocale): string {
  const list = terms.termOptions.join(', ');
  return fill(pricingCopy.termMonthsValue[locale], { list });
}

export function minimumUsersLabel(locale: PricingLocale): string {
  return fill(pricingCopy.minimumUsersValue[locale], { count: terms.minimumUsers });
}

export function nonprofitLabel(locale: PricingLocale): string {
  return fill(pricingCopy.nonprofitValue[locale], { pct: terms.nonprofitDiscountPct });
}
