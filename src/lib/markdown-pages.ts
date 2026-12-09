import { accessibilityContent } from '../data/accessibility';
import { privacyContent } from '../data/privacy';
import { termsContent } from '../data/terms';
import { trustContent } from '../data/trust';
import { services } from '../data/services';
import {
  comparisonRows,
  formatFromPrice,
  getPricingFaqs,
  pricingCopy,
  pricingPath,
  terms,
  tiers,
} from '../data/pricing';
import { getServiceDetails } from '../data/service-details';
import { industries } from '../data/industries';
import enterpriseAiAdoptionRoi from '../content/blog/enterprise-ai-adoption-roi.md?raw';
import enterpriseAiAdoptionRoiEs from '../content/blog/es/enterprise-ai-adoption-roi.md?raw';
import fractionalCioFirst90Days from '../content/blog/fractional-cio-first-90-days.md?raw';
import fractionalCioFirst90DaysEs from '../content/blog/es/fractional-cio-first-90-days.md?raw';
import managedItReportsLikeCio from '../content/blog/managed-it-reports-like-cio.md?raw';
import managedItReportsLikeCioEs from '../content/blog/es/managed-it-reports-like-cio.md?raw';
import nonprofitBoardFundedAiCaseStudy from '../content/blog/nonprofit-board-funded-ai-case-study.md?raw';
import nonprofitBoardFundedAiCaseStudyEs from '../content/blog/es/nonprofit-board-funded-ai-case-study.md?raw';
import miamiNonprofitDigitalTechStrategyCaseStudy from '../content/blog/miami-nonprofit-digital-tech-strategy-case-study.md?raw';
import miamiNonprofitDigitalTechStrategyCaseStudyEs from '../content/blog/es/miami-nonprofit-digital-tech-strategy-case-study.md?raw';
import educationSaasCityScaleCaseStudy from '../content/blog/education-saas-city-scale-case-study.md?raw';
import educationSaasCityScaleCaseStudyEs from '../content/blog/es/education-saas-city-scale-case-study.md?raw';
import healthcareNonprofitItTransformationCaseStudy from '../content/blog/healthcare-nonprofit-it-transformation-case-study.md?raw';
import healthcareNonprofitItTransformationCaseStudyEs from '../content/blog/es/healthcare-nonprofit-it-transformation-case-study.md?raw';
import retailItSixCountriesCaseStudy from '../content/blog/retail-it-six-countries-case-study.md?raw';
import retailItSixCountriesCaseStudyEs from '../content/blog/es/retail-it-six-countries-case-study.md?raw';
import enterpriseIntegrationMposCaseStudy from '../content/blog/enterprise-integration-mpos-case-study.md?raw';
import enterpriseIntegrationMposCaseStudyEs from '../content/blog/es/enterprise-integration-mpos-case-study.md?raw';
import zeroTrustMidMarketRollout from '../content/blog/zero-trust-mid-market-rollout.md?raw';
import zeroTrustMidMarketRolloutEs from '../content/blog/es/zero-trust-mid-market-rollout.md?raw';
import endpointSecurityBeyondTheEndpoint from '../content/blog/endpoint-security-beyond-the-endpoint.md?raw';
import endpointSecurityBeyondTheEndpointEs from '../content/blog/es/endpoint-security-beyond-the-endpoint.md?raw';
import emailSecuritySpfDkimDmarc from '../content/blog/email-security-spf-dkim-dmarc.md?raw';
import emailSecuritySpfDkimDmarcEs from '../content/blog/es/email-security-spf-dkim-dmarc.md?raw';
import suspectedCompromiseClientChecklist from '../content/blog/suspected-compromise-client-checklist.md?raw';
import suspectedCompromiseClientChecklistEs from '../content/blog/es/suspected-compromise-client-checklist.md?raw';
import gymFranchiseHybridItCaseStudy from '../content/blog/gym-franchise-hybrid-it-case-study.md?raw';
import gymFranchiseHybridItCaseStudyEs from '../content/blog/es/gym-franchise-hybrid-it-case-study.md?raw';
import howSmallBusinessAvoidsDowntime from '../content/blog/how-small-business-avoids-downtime.md?raw';
import howSmallBusinessAvoidsDowntimeEs from '../content/blog/es/how-small-business-avoids-downtime.md?raw';
import nginx2rootNginxHttp2VulnerabilitiesSmallBusiness from '../content/blog/nginx2root-nginx-http2-vulnerabilities-small-business.md?raw';
import nginx2rootNginxHttp2VulnerabilitiesSmallBusinessEs from '../content/blog/es/nginx2root-nginx-http2-vulnerabilities-small-business.md?raw';
import wordpress715QuietTaxAstro from '../content/blog/wordpress-7-1-5-quiet-tax-astro.md?raw';
import wordpress715QuietTaxAstroEs from '../content/blog/es/wordpress-7-1-5-quiet-tax-astro.md?raw';
import { formatMailingAddress, site } from './site';
import { en as enMessages } from '../i18n/en';
import { es as esMessages } from '../i18n/es';
import { localPages, type LocalPage } from '../data/local-pages';

function industriesMarkdown(locale: 'en' | 'es'): string {
  return industries
    .map((industry) => {
      const url = `https://cybercon-solutions.com${locale === 'es' ? '/es' : ''}/industries/${industry.slug}/`;
      return `- [${industry.title[locale]}](${url}): ${industry.summary[locale]}`;
    })
    .join('\n');
}

function industryPageMarkdown(slug: string, locale: 'en' | 'es'): string | null {
  const industry = industries.find((item) => item.slug === slug);
  if (!industry) return null;
  const help = industry.help
    .map((item) => `### ${item.title[locale]}\n\n${item.body[locale]}`)
    .join('\n\n');
  const challenges = industry.challenges.map((item) => `- ${item[locale]}`).join('\n');
  const directAnswer = industry.directAnswer?.[locale];
  return `---
title: "${industry.metaTitle[locale]}"
description: "${industry.metaDescription[locale]}"
---

# ${industry.title[locale]}

${directAnswer ? `${directAnswer}\n\n` : ''}${industry.lede[locale]}

${industry.overview[locale]}

## ${industry.challengesLabel[locale]}

${challenges}

## ${industry.helpLabel[locale]}

${help}
`;
}

function servicesMarkdown(locale: 'en' | 'es'): string {
  return services
    .map((s) => {
      const details = getServiceDetails(s.slug);
      const items = s.items.map((i) => `- ${i[locale]}`).join('\n');
      const audience = details ? `\n\n**${locale === 'es' ? 'Para quién' : 'Who it’s for'}:** ${details.audience[locale]}` : '';
      const overview = details ? `\n\n${details.overview[locale]}` : '';
      return `### ${s.id} — ${s.title[locale]}\n\n${s.summary[locale]}${audience}${overview}\n\n${items}`;
    })
    .join('\n\n');
}

const blogIndexEn = `---
title: "Notes on Managed IT, Cybersecurity & AI | Cybercon"
description: "Practical notes on enterprise AI, managed IT, and cybersecurity for South Florida leaders."
---

# Blog

Insights for technology leaders: workflows that ship, governance that accelerates, and metrics that survive budget season.

## Posts

- [WordPress 7.1.5: The Quiet Tax on Small Sites](https://cybercon-solutions.com/blog/wordpress-7-1-5-quiet-tax-astro/)
- [NGINX2Root: Critical NGINX Flaws Businesses Should Patch](https://cybercon-solutions.com/blog/nginx2root-nginx-http2-vulnerabilities-small-business/)
- [How Small Businesses Avoid Downtime in 2026](https://cybercon-solutions.com/blog/how-small-business-avoids-downtime/)
- [Suspected Compromise: Client Checklist](https://cybercon-solutions.com/blog/suspected-compromise-client-checklist/)
- [Enterprise Integration & mPOS: A Case Study](https://cybercon-solutions.com/blog/enterprise-integration-mpos-case-study/)
- [Case Study: Retail IT Across Six Countries](https://cybercon-solutions.com/blog/retail-it-six-countries-case-study/)
- [$1.3M Saved: Healthcare Nonprofit IT Case Study](https://cybercon-solutions.com/blog/healthcare-nonprofit-it-transformation-case-study/)
- [Education SaaS at City Scale: A Case Study](https://cybercon-solutions.com/blog/education-saas-city-scale-case-study/)
- [Board-Funded AI for Nonprofits: A Case Study](https://cybercon-solutions.com/blog/nonprofit-board-funded-ai-case-study/)
- [Enterprise AI Adoption & ROI: What Works](https://cybercon-solutions.com/blog/enterprise-ai-adoption-roi/)
- [The Fractional CIO Agenda: First 90 Days](https://cybercon-solutions.com/blog/fractional-cio-first-90-days/)
- [Zero Trust Without the Buzzwords: A Practical Rollout for Mid-Market IT](https://cybercon-solutions.com/blog/zero-trust-mid-market-rollout/)
- [Endpoint Security Has Moved Beyond the Endpoint](https://cybercon-solutions.com/blog/endpoint-security-beyond-the-endpoint/)
- [Email Security That Actually Stops Spoofing: SPF, DKIM, and DMARC](https://cybercon-solutions.com/blog/email-security-spf-dkim-dmarc/)
- [Managed IT Reports Like a CIO: SLAs & KPIs](https://cybercon-solutions.com/blog/managed-it-reports-like-cio/)
`;

const blogIndexEs = `---
title: "Blog de TI administrada, ciberseguridad e IA | Cybercon"
description: "Notas prácticas sobre IA empresarial, TI administrada y ciberseguridad para líderes del Sur de Florida."
---

# Blog

Perspectivas para líderes de tecnología: flujos que llegan a producción, gobernanza que acelera y métricas que aguantan la temporada de presupuestos.

## Entradas

- [WordPress 7.1.5: impuesto silencioso en pymes](https://cybercon-solutions.com/es/blog/wordpress-7-1-5-quiet-tax-astro/)
- [NGINX2Root: fallas de NGINX que toda pyme debe parchear](https://cybercon-solutions.com/es/blog/nginx2root-nginx-http2-vulnerabilities-small-business/)
- [Cómo una pyme evita caídas de TI en 2026](https://cybercon-solutions.com/es/blog/how-small-business-avoids-downtime/)
- [Sospecha de compromiso: lista del cliente](https://cybercon-solutions.com/es/blog/suspected-compromise-client-checklist/)
- [Integración empresarial y mPOS: un caso](https://cybercon-solutions.com/es/blog/enterprise-integration-mpos-case-study/)
- [Caso: TI de comercio en seis países](https://cybercon-solutions.com/es/blog/retail-it-six-countries-case-study/)
- [$1,3M ahorrados: caso de TI en una ONG de salud](https://cybercon-solutions.com/es/blog/healthcare-nonprofit-it-transformation-case-study/)
- [SaaS educativa a escala de ciudad: un caso](https://cybercon-solutions.com/es/blog/education-saas-city-scale-case-study/)
- [IA empresarial con ROI: caso en una ONG](https://cybercon-solutions.com/es/blog/nonprofit-board-funded-ai-case-study/)
- [IA empresarial y ROI: lo que sí funciona](https://cybercon-solutions.com/es/blog/enterprise-ai-adoption-roi/)
- [Agenda del CIO fraccionario: primeros 90 días](https://cybercon-solutions.com/es/blog/fractional-cio-first-90-days/)
- [Zero Trust sin jerga: un despliegue práctico para TI de mercado medio](https://cybercon-solutions.com/es/blog/zero-trust-mid-market-rollout/)
- [Seguridad de endpoints más allá del dispositivo](https://cybercon-solutions.com/es/blog/endpoint-security-beyond-the-endpoint/)
- [Seguridad del correo que sí frena la suplantación: SPF, DKIM y DMARC](https://cybercon-solutions.com/es/blog/email-security-spf-dkim-dmarc/)
- [TI administrada que reporta como un CIO](https://cybercon-solutions.com/es/blog/managed-it-reports-like-cio/)
`;

const contactEn = `---
title: "Contact Cybercon Solutions | South Florida IT"
description: "Tell Cybercon what’s broken, what it’s costing you, or where your team needs backup. Cooper City, Davie, and South Florida. We reply within one business day."
---

# Contact Cybercon Solutions

Tell us what’s broken — or what it’s costing you. Unpredictable IT spend, surprise invoices, or a team buried in routine tickets — we take that noise so you can run the business. Someone on our engineering team replies within one business day. No obligation.

- Phone: ${site.phoneDisplay}
- Email: ${site.email}
- Service area: ${site.serviceAreaFocus}
- Mailing address: ${formatMailingAddress()}

Send a message at https://cybercon-solutions.com/contact/ (protected by Cloudflare Turnstile), book a cost-and-risk assessment at https://cybercon-solutions.com/assessment/, or run the free site check at https://cybercon-solutions.com/services/web-design-development/#site-check.
`;

const contactEs = `---
title: "Contacto Cybercon Solutions | TI Sur de Florida"
description: "Cuéntale a Cybercon qué falla, cuánto te está costando o dónde tu equipo necesita refuerzo. Cooper City, Davie y el Sur de Florida. Respondemos en un día hábil."
---

# Contacto Cybercon Solutions

Cuéntanos qué falla — o cuánto te está costando. Gasto de TI impredecible, facturas sorpresa o un equipo enterrado en tickets rutinarios — nos llevamos ese ruido para que tú operes el negocio. Alguien de nuestro equipo de ingeniería responde en un día hábil. Sin compromiso.

- Teléfono: ${site.phoneDisplay}
- Correo: ${site.email}
- Zona de servicio: Cooper City, Davie y el sur de Florida
- Dirección postal: ${formatMailingAddress()}

Envía un mensaje en https://cybercon-solutions.com/es/contact/ (protegido con Cloudflare Turnstile), agenda una evaluación en https://cybercon-solutions.com/es/assessment/, o haz la revisión gratuita del sitio en https://cybercon-solutions.com/es/services/web-design-development/#site-check.
`;

const assessmentEn = `---
title: "Free IT Cost & Risk Assessment | Cybercon Solutions"
description: "Free assessment for South Florida businesses: spend, gaps, and what to retire. Managed IT, cybersecurity, fractional CIO — reply in one business day."
---

# Free IT Cost & Risk Assessment

See what your IT actually costs. No jargon tour. No obligation. We’ll walk through what you’re spending, what’s covered, and what’s left open.

Submit name, company, and work email via https://cybercon-solutions.com/assessment/ (protected by Cloudflare Turnstile). A real engineer replies within one business day. We never share your details.

Prefer a fast technical skim first? Start with the free site check at https://cybercon-solutions.com/services/web-design-development/#site-check, then book the assessment for the deeper pass. General inquiry? Use https://cybercon-solutions.com/contact/.
`;

const assessmentEs = `---
title: "Evaluación gratuita de costo y riesgo de TI | Cybercon Solutions"
description: "Evaluación gratuita en el Sur de Florida: gasto, vacíos y qué retirar. TI administrada, ciberseguridad y CIO fraccional — en un día hábil."
---

# Evaluación gratuita de costo y riesgo de TI

Mira lo que realmente cuesta tu TI. Sin rodeos. Sin compromiso. Revisamos juntos qué estás gastando, qué está cubierto y qué queda abierto.

Envía nombre, empresa y correo de trabajo en https://cybercon-solutions.com/es/assessment/ (protegido con Cloudflare Turnstile). Un ingeniero de nuestro equipo responde en un día hábil. Nunca compartimos tus datos.

¿Prefieres primero un vistazo técnico rápido? Empieza con la revisión gratuita del sitio en https://cybercon-solutions.com/es/services/web-design-development/#site-check y luego agenda la evaluación para el pase más profundo. ¿Consulta general? Usa https://cybercon-solutions.com/es/contact/.
`;

const pages: Record<string, string> = {
  '/': `---
title: "Managed IT & Cybersecurity in Cooper City & Davie | Cybercon"
description: "Predictable per-user IT for South Florida — no break/fix surprises. 24/7 help desk, monitoring, SOC-backed security. Free site check or assessment."
---

# Cybercon Solutions

Technology, handled.

Your IT department — without the overhead, the surprise invoices, or the 2 a.m. scramble. Predictable per-user pricing, 24/7 help desk, monitoring, and SOC-backed escalation when your team needs backup.

## See what your IT actually costs

No jargon tour. No obligation. We’ll walk through what you’re spending, what’s covered, and what’s left open. Prefer a fast technical skim first? Start with the free site check at https://cybercon-solutions.com/services/web-design-development/#site-check, then book the assessment for the deeper pass.

Submit name, company, and work email via the form on https://cybercon-solutions.com/ (protected by Cloudflare Turnstile).

## What we handle

One partner for the stack. One bill you can plan around. Proactive managed IT with per-user pricing — no break/fix surprises. We handle patching, monitoring, and the help desk so your people aren’t stuck being IT. When something serious hits, we escalate with you.

${servicesMarkdown('en')}

## Industries

IT that matches how your industry actually runs. See https://cybercon-solutions.com/#industries

${industriesMarkdown('en')}

## How an engagement works

Three phases. No surprises mid-project.

1. **Discovery** — What’s broken, what’s growing, and the budget and risk constraints that matter. You leave with priorities, gaps, and what to fund next — written so you can share it with whoever signs the checks.
2. **Strategy** — Priorities, risks, timeline, and next steps. Nothing starts until you’ve approved the scope and the approach.
3. **Execution** — We run the work, report on the cadence you choose, and stay on the hook through sign-off — and after, if you keep us on.

## Contact

info@cybercon-solutions.com · (754) 300-9786 · Cooper City & Davie, Florida
`,
  '/es/': `---
title: "TI y ciberseguridad en Cooper City y Davie | Cybercon"
description: "TI predecible por usuario en el Sur de Florida — sin sorpresas por fallas. Mesa 24/7, monitoreo y soporte del SOC. Revisión gratuita o evaluación."
---

# Cybercon Solutions

Tecnología, resuelta.

Tu departamento de TI — sin la sobrecarga, las facturas sorpresa ni la carrera a las 2 a.m. Precio predecible por usuario, mesa de ayuda 24/7, monitoreo y escalación con soporte del SOC cuando tu equipo necesita refuerzo.

## Mira lo que realmente cuesta tu TI

Sin rodeos. Sin compromiso. Revisamos juntos qué estás gastando, qué está cubierto y qué queda abierto. ¿Prefieres primero un vistazo técnico rápido? Empieza con la revisión gratuita del sitio en https://cybercon-solutions.com/es/services/web-design-development/#site-check y luego agenda la evaluación para el pase más profundo.

Envía nombre, empresa y correo de trabajo en el formulario de https://cybercon-solutions.com/es/ (protegido con Cloudflare Turnstile).

## Lo que gestionamos

Un solo proveedor para el stack tecnológico. Una factura que puedes planificar. TI administrada proactiva con precio por usuario — sin sorpresas por fallas. Nos ocupamos del parcheo, el monitoreo y la mesa de ayuda para que tu gente no tenga que hacer de TI. Cuando algo serio ocurre, escalamos contigo.

${servicesMarkdown('es')}

## Industrias

TI que encaja con cómo opera tu sector de verdad. Ver https://cybercon-solutions.com/es/#industries

${industriesMarkdown('es')}

## Cómo trabajamos juntos

Tres fases. Sin sorpresas a mitad de camino.

1. **Descubrimiento** — Qué falla, qué crece y las restricciones de presupuesto y riesgo que importan. Sales con prioridades, vacíos y qué financiar después — escrito para que puedas compartirlo con quien aprueba el presupuesto.
2. **Estrategia** — Prioridades, riesgos, plazos y siguientes pasos. Nada arranca hasta que apruebas el alcance y el enfoque.
3. **Ejecución** — Llevamos el trabajo, reportamos con la cadencia que elijas y respondemos hasta el cierre — y después, si nos mantienes.

## Contacto

info@cybercon-solutions.com · (754) 300-9786 · Cooper City y Davie, Florida
`,
  '/privacy/': privacyToMarkdown('en'),
  '/privacy': privacyToMarkdown('en'),
  '/es/privacy/': privacyToMarkdown('es'),
  '/es/privacy': privacyToMarkdown('es'),
  '/accessibility/': accessibilityToMarkdown('en'),
  '/accessibility': accessibilityToMarkdown('en'),
  '/es/accessibility/': accessibilityToMarkdown('es'),
  '/es/accessibility': accessibilityToMarkdown('es'),
  '/trust/': trustToMarkdown('en'),
  '/trust': trustToMarkdown('en'),
  '/es/trust/': trustToMarkdown('es'),
  '/es/trust': trustToMarkdown('es'),
  '/terms/': termsToMarkdown('en'),
  '/terms': termsToMarkdown('en'),
  '/es/terms/': termsToMarkdown('es'),
  '/es/terms': termsToMarkdown('es'),
  '/contact/': contactEn,
  '/contact': contactEn,
  '/es/contact/': contactEs,
  '/es/contact': contactEs,
  '/assessment/': assessmentEn,
  '/assessment': assessmentEn,
  '/es/assessment/': assessmentEs,
  '/es/assessment': assessmentEs,
  '/search/': `---
title: "Search | Cybercon"
---

# Search

Find pages and services across cybercon-solutions.com using the on-site search powered by Pagefind.
`,
  '/search': `---
title: "Search | Cybercon"
---

# Search

Find pages and services across cybercon-solutions.com using the on-site search powered by Pagefind.
`,
  '/es/search/': `---
title: "Buscar | Cybercon"
---

# Buscar

Encuentra páginas y servicios en cybercon-solutions.com con la búsqueda del sitio (Pagefind).
`,
  '/es/search': `---
title: "Buscar | Cybercon"
---

# Buscar

Encuentra páginas y servicios en cybercon-solutions.com con la búsqueda del sitio (Pagefind).
`,
  '/blog/': blogIndexEn,
  '/blog': blogIndexEn,
  '/es/blog/': blogIndexEs,
  '/es/blog': blogIndexEs,
  '/blog/nonprofit-board-funded-ai-case-study/': nonprofitBoardFundedAiCaseStudy,
  '/blog/nonprofit-board-funded-ai-case-study': nonprofitBoardFundedAiCaseStudy,
  '/es/blog/nonprofit-board-funded-ai-case-study/': nonprofitBoardFundedAiCaseStudyEs,
  '/es/blog/nonprofit-board-funded-ai-case-study': nonprofitBoardFundedAiCaseStudyEs,
  '/blog/miami-nonprofit-digital-tech-strategy-case-study/': miamiNonprofitDigitalTechStrategyCaseStudy,
  '/blog/miami-nonprofit-digital-tech-strategy-case-study': miamiNonprofitDigitalTechStrategyCaseStudy,
  '/es/blog/miami-nonprofit-digital-tech-strategy-case-study/': miamiNonprofitDigitalTechStrategyCaseStudyEs,
  '/es/blog/miami-nonprofit-digital-tech-strategy-case-study': miamiNonprofitDigitalTechStrategyCaseStudyEs,
  '/blog/education-saas-city-scale-case-study/': educationSaasCityScaleCaseStudy,
  '/blog/education-saas-city-scale-case-study': educationSaasCityScaleCaseStudy,
  '/es/blog/education-saas-city-scale-case-study/': educationSaasCityScaleCaseStudyEs,
  '/es/blog/education-saas-city-scale-case-study': educationSaasCityScaleCaseStudyEs,
  '/blog/healthcare-nonprofit-it-transformation-case-study/': healthcareNonprofitItTransformationCaseStudy,
  '/blog/healthcare-nonprofit-it-transformation-case-study': healthcareNonprofitItTransformationCaseStudy,
  '/es/blog/healthcare-nonprofit-it-transformation-case-study/': healthcareNonprofitItTransformationCaseStudyEs,
  '/es/blog/healthcare-nonprofit-it-transformation-case-study': healthcareNonprofitItTransformationCaseStudyEs,
  '/blog/retail-it-six-countries-case-study/': retailItSixCountriesCaseStudy,
  '/blog/retail-it-six-countries-case-study': retailItSixCountriesCaseStudy,
  '/es/blog/retail-it-six-countries-case-study/': retailItSixCountriesCaseStudyEs,
  '/es/blog/retail-it-six-countries-case-study': retailItSixCountriesCaseStudyEs,
  '/blog/enterprise-integration-mpos-case-study/': enterpriseIntegrationMposCaseStudy,
  '/blog/enterprise-integration-mpos-case-study': enterpriseIntegrationMposCaseStudy,
  '/es/blog/enterprise-integration-mpos-case-study/': enterpriseIntegrationMposCaseStudyEs,
  '/es/blog/enterprise-integration-mpos-case-study': enterpriseIntegrationMposCaseStudyEs,
  '/blog/enterprise-ai-adoption-roi/': enterpriseAiAdoptionRoi,
  '/blog/enterprise-ai-adoption-roi': enterpriseAiAdoptionRoi,
  '/es/blog/enterprise-ai-adoption-roi/': enterpriseAiAdoptionRoiEs,
  '/es/blog/enterprise-ai-adoption-roi': enterpriseAiAdoptionRoiEs,
  '/blog/fractional-cio-first-90-days/': fractionalCioFirst90Days,
  '/blog/fractional-cio-first-90-days': fractionalCioFirst90Days,
  '/es/blog/fractional-cio-first-90-days/': fractionalCioFirst90DaysEs,
  '/es/blog/fractional-cio-first-90-days': fractionalCioFirst90DaysEs,
  '/blog/zero-trust-mid-market-rollout/': zeroTrustMidMarketRollout,
  '/blog/zero-trust-mid-market-rollout': zeroTrustMidMarketRollout,
  '/es/blog/zero-trust-mid-market-rollout/': zeroTrustMidMarketRolloutEs,
  '/es/blog/zero-trust-mid-market-rollout': zeroTrustMidMarketRolloutEs,
  '/blog/endpoint-security-beyond-the-endpoint/': endpointSecurityBeyondTheEndpoint,
  '/blog/endpoint-security-beyond-the-endpoint': endpointSecurityBeyondTheEndpoint,
  '/es/blog/endpoint-security-beyond-the-endpoint/': endpointSecurityBeyondTheEndpointEs,
  '/es/blog/endpoint-security-beyond-the-endpoint': endpointSecurityBeyondTheEndpointEs,
  '/blog/email-security-spf-dkim-dmarc/': emailSecuritySpfDkimDmarc,
  '/blog/email-security-spf-dkim-dmarc': emailSecuritySpfDkimDmarc,
  '/es/blog/email-security-spf-dkim-dmarc/': emailSecuritySpfDkimDmarcEs,
  '/es/blog/email-security-spf-dkim-dmarc': emailSecuritySpfDkimDmarcEs,
  '/blog/suspected-compromise-client-checklist/': suspectedCompromiseClientChecklist,
  '/blog/suspected-compromise-client-checklist': suspectedCompromiseClientChecklist,
  '/es/blog/suspected-compromise-client-checklist/': suspectedCompromiseClientChecklistEs,
  '/es/blog/suspected-compromise-client-checklist': suspectedCompromiseClientChecklistEs,
  '/blog/gym-franchise-hybrid-it-case-study/': gymFranchiseHybridItCaseStudy,
  '/blog/gym-franchise-hybrid-it-case-study': gymFranchiseHybridItCaseStudy,
  '/es/blog/gym-franchise-hybrid-it-case-study/': gymFranchiseHybridItCaseStudyEs,
  '/es/blog/gym-franchise-hybrid-it-case-study': gymFranchiseHybridItCaseStudyEs,
  '/blog/managed-it-reports-like-cio/': managedItReportsLikeCio,
  '/blog/managed-it-reports-like-cio': managedItReportsLikeCio,
  '/es/blog/managed-it-reports-like-cio/': managedItReportsLikeCioEs,
  '/es/blog/managed-it-reports-like-cio': managedItReportsLikeCioEs,
  '/blog/how-small-business-avoids-downtime/': howSmallBusinessAvoidsDowntime,
  '/blog/how-small-business-avoids-downtime': howSmallBusinessAvoidsDowntime,
  '/es/blog/how-small-business-avoids-downtime/': howSmallBusinessAvoidsDowntimeEs,
  '/es/blog/how-small-business-avoids-downtime': howSmallBusinessAvoidsDowntimeEs,
  '/blog/nginx2root-nginx-http2-vulnerabilities-small-business/': nginx2rootNginxHttp2VulnerabilitiesSmallBusiness,
  '/blog/nginx2root-nginx-http2-vulnerabilities-small-business': nginx2rootNginxHttp2VulnerabilitiesSmallBusiness,
  '/es/blog/nginx2root-nginx-http2-vulnerabilities-small-business/': nginx2rootNginxHttp2VulnerabilitiesSmallBusinessEs,
  '/es/blog/nginx2root-nginx-http2-vulnerabilities-small-business': nginx2rootNginxHttp2VulnerabilitiesSmallBusinessEs,
  '/blog/wordpress-7-1-5-quiet-tax-astro/': wordpress715QuietTaxAstro,
  '/blog/wordpress-7-1-5-quiet-tax-astro': wordpress715QuietTaxAstro,
  '/es/blog/wordpress-7-1-5-quiet-tax-astro/': wordpress715QuietTaxAstroEs,
  '/es/blog/wordpress-7-1-5-quiet-tax-astro': wordpress715QuietTaxAstroEs,
};

function aboutMarkdown(locale: 'en' | 'es'): string {
  const a = (locale === 'es' ? esMessages : enMessages).about;
  const base = `https://cybercon-solutions.com${locale === 'es' ? '/es' : ''}`;
  return `---
title: "${a.metaTitle}"
description: "${a.metaDescription}"
---

# ${a.title}

${a.lede}

${a.body.join('\n\n')}

## ${a.credentialsTitle}

${a.credentials.map((item) => `- ${item}`).join('\n')}

## ${locale === 'es' ? 'Enlaces' : 'Links'}

- ${a.resultsCta}: ${base}/blog/
- ${a.assessmentCta}: ${base}/assessment/
- LinkedIn: https://www.linkedin.com/company/cybercon-solutions-llc
`;
}

function localPageMarkdown(page: LocalPage, locale: 'en' | 'es'): string {
  const base = `https://cybercon-solutions.com${locale === 'es' ? '/es' : ''}`;
  const industriesList = page.industries.items
    .map((item) => `### ${item.title[locale]}\n\n${item.body[locale]}`)
    .join('\n\n');
  const faqs = page.faqs
    .map((faq) => `### ${faq.question[locale]}\n\n${faq.answer[locale]}`)
    .join('\n\n');
  return `---
title: "${page.metaTitle[locale]}"
description: "${page.metaDescription[locale]}"
---

# ${page.h1[locale]}

${page.lede[locale]}

## ${page.onsite.title[locale]}

${page.onsite.body[locale]}

## ${page.industries.title[locale]}

${industriesList}

## ${page.local.title[locale]}

${page.local.paragraphs.map((para) => para[locale]).join('\n\n')}

## ${locale === 'es' ? 'Preguntas frecuentes' : 'FAQ'}

${faqs}

## ${page.cta.title[locale]}

${page.cta.body[locale]} ${base}/assessment/
`;
}

for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : '';
  const about = aboutMarkdown(locale);
  pages[`${prefix}/about/`] = about;
  pages[`${prefix}/about`] = about;
  for (const page of localPages) {
    const md = localPageMarkdown(page, locale);
    pages[`${prefix}/services/managed-it/${page.slug}/`] = md;
    pages[`${prefix}/services/managed-it/${page.slug}`] = md;
  }
}

for (const industry of industries) {
  const en = industryPageMarkdown(industry.slug, 'en');
  const es = industryPageMarkdown(industry.slug, 'es');
  if (en) {
    pages[`/industries/${industry.slug}/`] = en;
    pages[`/industries/${industry.slug}`] = en;
  }
  if (es) {
    pages[`/es/industries/${industry.slug}/`] = es;
    pages[`/es/industries/${industry.slug}`] = es;
  }
}

function privacyToMarkdown(locale: 'en' | 'es'): string {
  const p = privacyContent[locale];
  const parts = [
    '---',
    `title: "${p.metaTitle}"`,
    `description: "${p.metaDescription}"`,
    '---',
    '',
    `# ${p.title}`,
    '',
    p.lastUpdated,
    '',
    p.intro,
    '',
    `## ${p.controllerHeading}`,
    '',
    p.controller,
  ];

  for (const section of p.sections) {
    parts.push('', `## ${section.heading}`, '');
    if ('body' in section && section.body) parts.push(section.body, '');
    if ('blocks' in section && section.blocks) {
      for (const b of section.blocks) {
        parts.push(`### ${b.sub}`, '', b.body, '');
      }
    }
    if ('list' in section && section.list) {
      for (const item of section.list) parts.push(`- ${item}`);
      parts.push('');
    }
    if ('table' in section && section.table) {
      const { headers, rows } = section.table;
      parts.push(`| ${headers.join(' | ')} |`);
      parts.push(`| ${headers.map(() => '---').join(' | ')} |`);
      for (const row of rows) parts.push(`| ${row.join(' | ')} |`);
      parts.push('');
    }
    if ('after' in section && section.after) parts.push(section.after, '');
  }

  return parts.join('\n');
}

function accessibilityToMarkdown(locale: 'en' | 'es'): string {
  const a = accessibilityContent[locale];
  const parts = [
    '---',
    `title: "${a.metaTitle}"`,
    `description: "${a.metaDescription}"`,
    '---',
    '',
    `# ${a.title}`,
    '',
    a.lastUpdated,
    '',
    a.intro,
  ];

  for (const section of a.sections) {
    parts.push('', `## ${section.heading}`, '');
    if (section.body) parts.push(section.body, '');
    if (section.contact) {
      const c = section.contact;
      parts.push(
        c.org,
        `${c.mailingLabel}: ${c.mailing}`,
        `${c.emailLabel}: ${c.email}`,
        `${c.phoneLabel}: ${c.phoneDisplay}`,
        `${c.formLabel}: ${c.formHref}`,
        '',
      );
    }
    if (section.list) {
      for (const item of section.list) parts.push(`- ${item}`);
      parts.push('');
    }
    if (section.after) parts.push(section.after, '');
  }

  return parts.join('\n');
}

function termsToMarkdown(locale: 'en' | 'es'): string {
  const terms = termsContent[locale];
  const privacyPath = locale === 'es' ? '/es/privacy/' : '/privacy/';
  const parts = [
    '---',
    `title: "${terms.metaTitle}"`,
    `description: "${terms.metaDescription}"`,
    '---',
    '',
    `# ${terms.title}`,
    '',
    terms.lastUpdated,
    '',
    terms.intro,
    '',
    `${terms.introLink.before}[${terms.introLink.label}](${privacyPath})${terms.introLink.after}`,
  ];

  for (const section of terms.sections) {
    parts.push('', `## ${section.heading}`, '');
    if (section.body) parts.push(section.body, '');
    if (section.contact) {
      const c = section.contact;
      parts.push(
        c.org,
        `${c.mailingLabel}: ${c.mailing}`,
        `${c.emailLabel}: ${c.email}`,
        `${c.phoneLabel}: ${c.phoneDisplay}`,
        '',
      );
    }
    if (section.list) {
      for (const item of section.list) parts.push(`- ${item}`);
      parts.push('');
    }
    if (section.after) parts.push(section.after, '');
  }

  return parts.join('\n');
}

function trustToMarkdown(locale: 'en' | 'es'): string {
  const trust = trustContent[locale];
  const parts = [
    '---',
    `title: "${trust.metaTitle}"`,
    `description: "${trust.metaDescription}"`,
    '---',
    '',
    `# ${trust.title}`,
    '',
    trust.lastUpdated,
    '',
    trust.intro,
  ];

  for (const section of trust.sections) {
    parts.push('', `## ${section.heading}`, '');
    if (section.body) parts.push(section.body, '');
    if (section.contact) {
      const c = section.contact;
      parts.push(
        c.org,
        `${c.mailingLabel}: ${c.mailing}`,
        `${c.emailLabel}: ${c.email}`,
        `${c.phoneLabel}: ${c.phoneDisplay}`,
        `${c.formLabel}: ${c.formHref}`,
        '',
      );
    }
    if (section.list) {
      for (const item of section.list) parts.push(`- ${item}`);
      parts.push('');
    }
    if (section.links) {
      for (const link of section.links) parts.push(`- [${link.label}](${link.href})`);
      parts.push('');
    }
    if (section.after) parts.push(section.after, '');
  }

  return parts.join('\n');
}

function servicePageMarkdown(slug: string, locale: 'en' | 'es'): string | null {
  const service = services.find((item) => item.slug === slug);
  const details = getServiceDetails(slug);
  if (!service || !details) return null;
  const directAnswer = details.directAnswer?.[locale];
  const faqs = details.faqs
    .map((faq) => `### ${faq.question[locale]}\n\n${faq.answer[locale]}`)
    .join('\n\n');
  return `---
title: "${details.metaTitle[locale]}"
description: "${details.metaDescription[locale]}"
---

# ${service.title[locale]}

${directAnswer ? `${directAnswer}\n\n` : ''}${details.overview[locale]}

## ${locale === 'es' ? 'Preguntas frecuentes' : 'FAQ'}

${faqs}
`;
}

function pricingMarkdown(locale: 'en' | 'es'): string {
  const title = pricingCopy.metaTitle[locale];
  const description = pricingCopy.metaDescription[locale];
  const tierLines = tiers
    .map((tier) => {
      const includes = tier.includes.map((item) => item[locale]).join('; ');
      return `- **${tier.name[locale]}** — ${formatFromPrice(tier.fromPrice, locale)}. ${tier.audience[locale]}. ${includes}.`;
    })
    .join('\n');
  const faqs = getPricingFaqs()
    .map((faq) => `### ${faq.question[locale]}\n\n${faq.answer[locale]}`)
    .join('\n\n');
  const rows = comparisonRows()
    .map((row) => {
      const marks = row.includedIn
        .map((on) =>
          on ? (locale === 'es' ? 'incluido' : 'included') : locale === 'es' ? 'no incluido' : 'not included',
        )
        .join(' | ');
      return `| ${row.label[locale]} | ${marks} |`;
    })
    .join('\n');
  const header = `| ${pricingCopy.capability[locale]} | ${tiers.map((tier) => tier.name[locale]).join(' | ')} |`;
  const divider = `| --- | ${tiers.map(() => '---').join(' | ')} |`;

  return `---
title: "${title}"
description: "${description}"
---

# ${pricingCopy.heroTitle[locale]}

${pricingCopy.heroLede[locale]}

## ${pricingCopy.tiersHeading[locale]}

${tierLines}

## ${pricingCopy.finePrintTitle[locale]}

- ${pricingCopy.labels.onboarding[locale]}: ${terms.onboarding[locale]}
- ${pricingCopy.labels.minimumUsers[locale]}: ${terms.minimumUsers}
- ${pricingCopy.labels.terms[locale]}: ${terms.termOptions.join(', ')}
- ${pricingCopy.labels.exit[locale]}: ${terms.exitTerms[locale]}
- ${pricingCopy.labels.notIncluded[locale]}: ${terms.notIncluded.map((item) => item[locale]).join('; ')}
- ${pricingCopy.labels.priceChanges[locale]}: ${terms.priceChanges[locale]}
- ${pricingCopy.labels.nonprofit[locale]}: ${terms.nonprofitDiscountPct}%

## ${pricingCopy.compareHeading[locale]}

${header}
${divider}
${rows}

## ${pricingCopy.faqHeading[locale]}

${faqs}

${locale === 'es' ? 'Cotización exacta' : 'Exact quote'}: https://cybercon-solutions.com${pricingPath(locale)}
`;
}

pages[pricingPath('en')] = pricingMarkdown('en');
pages[pricingPath('es')] = pricingMarkdown('es');

for (const service of services) {
  const enPage = servicePageMarkdown(service.slug, 'en');
  const esPage = servicePageMarkdown(service.slug, 'es');
  if (enPage) {
    pages[`/services/${service.slug}/`] = enPage;
    pages[`/services/${service.slug}`] = enPage;
  }
  if (esPage) {
    pages[`/es/services/${service.slug}/`] = esPage;
    pages[`/es/services/${service.slug}`] = esPage;
  }
}

export function getPageMarkdown(pathname: string): string | null {
  const normalized = pathname.endsWith('/') && pathname.length > 1 ? pathname : pathname;
  const withSlash = normalized.endsWith('/') ? normalized : `${normalized}/`;
  const withoutSlash = withSlash === '/' ? '/' : withSlash.slice(0, -1);
  return pages[withSlash] ?? pages[withoutSlash] ?? pages[pathname] ?? null;
}

/** Canonical (trailing-slash) paths that have a Markdown variant. */
export function listMarkdownPaths(): string[] {
  return Object.keys(pages).filter((key) => key.endsWith('/'));
}

/**
 * Static Markdown URL for a canonical page path, e.g.
 * `/services/managed-it/` → `/md/services/managed-it.md`, `/` → `/md/index.md`.
 * Prerendered pages are served as static assets before the Worker runs, so
 * Accept-header negotiation cannot reach them; these files are the reliable path.
 */
export function markdownUrlFor(pathname: string): string | null {
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (!pages[withSlash]) return null;
  const trimmed = withSlash.replace(/^\/|\/$/g, '');
  if (trimmed === '') return '/md/index.md';
  if (trimmed === 'es') return '/md/es/index.md';
  return `/md/${trimmed}.md`;
}
