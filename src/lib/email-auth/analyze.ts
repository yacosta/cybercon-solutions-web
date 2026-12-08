import { readResponseText } from '../security';
import { answersOf, queryDns, queryTxt } from './dns';
import { gradeLabel, phrases, severityLabel } from './messages';
import { walkSpf, type SpfWalk } from './spf';
import type {
  EmailAuthLocale,
  EmailAuthReport,
  LetterGrade,
  Observation,
  ProtocolResult,
  Severity,
} from './types';

/** Selectors a mid-market tenant is likely to publish. Callers can add more. */
export const AUTO_DKIM_SELECTORS = [
  'selector1',
  'selector2',
  'google',
  'k1',
  'k2',
  's1',
  's2',
  'default',
  'dkim',
  'mail',
  'protonmail',
  'protonmail2',
  'protonmail3',
  'cm',
  'smtp',
  'mandrill',
] as const;

const MAX_SELECTORS = 24;

export function gradeFor(score: number): LetterGrade {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

export function sanitizeSelectors(extra: string[] | undefined): string[] {
  const cleaned = (extra ?? [])
    .map((value) => value.trim().toLowerCase())
    .filter((value) => /^[a-z0-9](?:[a-z0-9_-]{0,62})$/.test(value));
  const unique = [...new Set([...AUTO_DKIM_SELECTORS, ...cleaned])];
  return unique.slice(0, MAX_SELECTORS);
}

function tagMap(record: string): Map<string, string> {
  const tags = new Map<string, string>();
  for (const part of record.split(';')) {
    const piece = part.trim();
    if (!piece) continue;
    const eq = piece.indexOf('=');
    if (eq === -1) continue;
    tags.set(piece.slice(0, eq).trim().toLowerCase(), piece.slice(eq + 1).trim());
  }
  return tags;
}

function obs(
  locale: EmailAuthLocale,
  id: string,
  severity: Severity,
  title: string,
  impact: string,
  fix: string,
): Observation {
  return { id, severity, severityLabel: severityLabel(locale, severity), title, impact, fix };
}

interface DkimHit {
  selector: string;
  record: string;
}

async function lookupDkim(domain: string, selectors: string[]): Promise<{
  availability: 'ok' | 'error';
  hits: DkimHit[];
}> {
  let errors = 0;
  const hits: DkimHit[] = [];
  const queue = [...selectors];
  const workers = Array.from({ length: Math.min(8, queue.length) }, async () => {
    while (queue.length > 0) {
      const selector = queue.shift();
      if (!selector) return;
      const name = `${selector}._domainkey.${domain}`;
      const txt = await queryTxt(name);
      if (!txt.ok || txt.status === 2) {
        errors += 1;
        continue;
      }
      const record = answersOf(txt, 'TXT').find((row) => /v=dkim1|p=/i.test(row));
      if (!record) continue;
      const tags = tagMap(record);
      const key = tags.get('p') ?? '';
      if (!key) continue;
      hits.push({ selector, record });
    }
  });
  await Promise.all(workers);
  hits.sort((a, b) => selectors.indexOf(a.selector) - selectors.indexOf(b.selector));
  if (hits.length === 0 && errors === selectors.length) return { availability: 'error', hits };
  return { availability: 'ok', hits };
}

async function fetchMtaStsPolicy(domain: string): Promise<string | null> {
  const host = `mta-sts.${domain}`;
  let url = `https://${host}/.well-known/mta-sts.txt`;
  for (let hop = 0; hop < 2; hop += 1) {
    try {
      const res = await fetch(url, {
        redirect: 'manual',
        headers: {
          accept: 'text/plain',
          'user-agent': 'CyberconEmailAuth/1.0 (+https://cybercon-solutions.com/)',
        },
        signal: AbortSignal.timeout(5000),
      });
      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) return null;
        const next = new URL(location, url);
        if (next.protocol !== 'https:' || next.hostname !== host) return null;
        url = next.toString();
        continue;
      }
      if (!res.ok) return null;
      return readResponseText(res, 4000);
    } catch {
      return null;
    }
  }
  return null;
}

function policyMode(body: string | null): string | null {
  if (!body) return null;
  const match = body.match(/^mode:\s*(\S+)/im);
  return match?.[1]?.toLowerCase() ?? null;
}

function buildSummary(
  locale: EmailAuthLocale,
  domain: string,
  score: number,
  grade: LetterGrade,
  notes: string[],
): string {
  const label = gradeLabel(locale, grade);
  const head =
    locale === 'es'
      ? `${domain} queda en ${score} (${grade}, ${label}).`
      : `${domain} scores ${score} (${grade}, ${label}).`;
  if (notes.length === 0) {
    return locale === 'es'
      ? `${head} Los registros que consultamos están publicados.`
      : `${head} The records we checked are published.`;
  }
  return `${head} ${notes.slice(0, 3).join(' ')}`;
}

/**
 * Public DNS read of the mail-auth records receivers actually use.
 * DKIM “not found” means none of the selectors we queried published a key.
 */
export async function analyzeDomain(
  domain: string,
  locale: EmailAuthLocale,
  selectors: string[],
): Promise<EmailAuthReport | null> {
  const t = phrases[locale];
  const es = locale === 'es';
  const [dmarcRes, spf, dkim, bimiRes, mtaRes, tlsRes, aRes, aaaaRes, nsRes, mxRes, dsRes, dnskeyRes] =
    await Promise.all([
      queryTxt(`_dmarc.${domain}`),
      walkSpf(domain),
      lookupDkim(domain, selectors),
      queryTxt(`default._bimi.${domain}`),
      queryTxt(`_mta-sts.${domain}`),
      queryTxt(`_smtp._tls.${domain}`),
      queryDns(domain, 'A'),
      queryDns(domain, 'AAAA'),
      queryDns(domain, 'NS'),
      queryDns(domain, 'MX'),
      queryDns(domain, 'DS'),
      queryDns(domain, 'DNSKEY'),
    ]);

  const lookupsFailed = [dmarcRes, bimiRes, mtaRes, tlsRes, aRes, nsRes].filter((row) => !row.ok).length;
  if (lookupsFailed >= 4) return null;

  const observations: Observation[] = [];
  let score = 0;

  const dmarcTxt = dmarcRes.ok ? answersOf(dmarcRes, 'TXT').find((row) => /^v=dmarc1/i.test(row)) ?? null : null;
  const dmarcTags = dmarcTxt ? tagMap(dmarcTxt) : null;
  const policy = (dmarcTags?.get('p') ?? '').toLowerCase();
  const rua = dmarcTags?.get('rua') ?? '';
  const pctRaw = dmarcTags?.get('pct');
  const pct = pctRaw === undefined ? 100 : Number.parseInt(pctRaw, 10);

  const dmarc: ProtocolResult = {
    id: 'dmarc',
    name: t.dmarcName,
    status: 'fail',
    statusLabel: t.notFound,
    summary: '',
    record: dmarcTxt,
    details: [],
  };

  if (!dmarcRes.ok) {
    dmarc.status = 'unknown';
    dmarc.statusLabel = t.unreadable;
    dmarc.summary = es
      ? 'No pudimos leer el registro DMARC en este intento.'
      : 'We could not read the DMARC record on this attempt.';
  } else if (!dmarcTxt || !policy) {
    dmarc.summary = es
      ? 'No hay un registro DMARC. Muchos receptores igual entregan correo que suplanta este dominio.'
      : 'No DMARC record is published. Many receivers still deliver mail that spoofs this domain.';
    observations.push(
      obs(
        locale,
        'dmarc-missing',
        'critical',
        es ? 'DMARC no está publicado' : 'DMARC is not published',
        es
          ? 'Sin política, el dominio se puede usar en el campo De y el mensaje igual llega.'
          : 'Without a policy, the domain can be used in the From field and the message still arrives.',
        es
          ? 'Publica un TXT en _dmarc con p=none y un rua que alguien lea. Pasa a quarantine y luego a reject cuando los envíos legítimos alineen.'
          : 'Publish a TXT at _dmarc with p=none and an rua someone reads. Move to quarantine, then reject, once legitimate senders align.',
      ),
    );
  } else {
    score += 16;
    if (policy === 'reject') score += 22;
    else if (policy === 'quarantine') score += 12;
    else if (policy === 'none') score += 4;
    if (rua) score += 8;
    dmarc.status = policy === 'none' ? 'warn' : 'pass';
    dmarc.statusLabel = policy === 'none' ? t.error : t.valid;
    dmarc.summary = es
      ? `${t.policy}: ${policy}. ${rua ? t.reportingOn : t.reportingOff}.`
      : `${t.policy}: ${policy}. ${rua ? t.reportingOn : t.reportingOff}.`;
    dmarc.details.push(es ? `${t.policy}: ${policy}` : `${t.policy}: ${policy}`);
    if (dmarcTags?.get('sp')) dmarc.details.push(`sp=${dmarcTags.get('sp')}`);
    dmarc.details.push(rua ? `${t.reportingOn} (${rua})` : t.reportingOff);
    if (policy === 'none') {
      observations.push(
        obs(
          locale,
          'dmarc-none',
          'high',
          es ? 'DMARC está en solo monitoreo' : 'DMARC is monitor-only',
          es
            ? 'p=none pide informes y no pide a los receptores que rechacen la suplantación.'
            : 'p=none asks for reports and does not ask receivers to reject spoofed mail.',
          es
            ? 'Lee los informes, alinea SPF y DKIM de cada sistema que envía, y sube la política. No pases a reject el mismo día si la nómina sale por un tercero.'
            : 'Read the reports, align SPF and DKIM for every system that sends, then tighten the policy. Do not jump to reject the same day payroll leaves through a third party.',
        ),
      );
    } else if (policy === 'quarantine') {
      observations.push(
        obs(
          locale,
          'dmarc-quarantine',
          'medium',
          es ? 'DMARC está en cuarentena' : 'DMARC is at quarantine',
          es
            ? 'El correo que falla puede ir a spam en vez de rebotar.'
            : 'Mail that fails can land in spam instead of bouncing.',
          es
            ? 'Cuando los informes se vean limpios durante unas semanas, pasa p= a reject.'
            : 'Once reports stay clean for a few weeks, move p= to reject.',
        ),
      );
    }
    if (!rua) {
      observations.push(
        obs(
          locale,
          'dmarc-no-rua',
          'medium',
          es ? 'Informes agregados (RUA) apagados' : 'Aggregate reports (RUA) are off',
          es
            ? 'Sin rua no ves quién envía como el dominio ni por qué falla la autenticación.'
            : 'Without rua you cannot see who sends as the domain or why authentication fails.',
          es
            ? 'Agrega rua=mailto: a un buzón que alguien abra, o a un servicio que lea los XML. Reject igual bloquea suplantación; los informes dicen qué más envía.'
            : 'Add rua=mailto: to a mailbox someone opens, or to a service that reads the XML. Reject still blocks spoofing; the reports show what else is sending.',
        ),
      );
    }
    if (Number.isFinite(pct) && pct < 100) {
      dmarc.details.push(`pct=${pct}`);
      observations.push(
        obs(
          locale,
          'dmarc-pct',
          'low',
          es ? `DMARC aplica al ${pct}% del correo` : `DMARC applies to ${pct}% of mail`,
          es
            ? 'El resto no está cubierto por la política.'
            : 'The rest of the mail is outside the policy.',
          es ? 'Sube pct a 100 cuando los envíos legítimos pasen.' : 'Raise pct to 100 once legitimate mail passes.',
        ),
      );
    }
  }

  const spfResult = spfProtocol(locale, spf, t);
  if (spf.availability === 'ok') {
    score += 14;
    if (spf.qualifier === 'fail') score += 6;
    else if (spf.qualifier === 'softfail') score += 4;
    else if (spf.qualifier === 'neutral') score += 1;
    const dirty = spf.issues.some((issue) => issue.code === 'void_include' || issue.code === 'lookup_limit');
    score += dirty ? 2 : 6;
    if (spf.qualifier === 'pass') {
      observations.push(
        obs(
          locale,
          'spf-plus-all',
          'critical',
          es ? 'SPF termina en +all' : 'SPF ends in +all',
          es
            ? '+all autoriza a cualquier servidor a enviar como el dominio.'
            : '+all authorizes any server to send as the domain.',
          es
            ? 'Cámbialo a ~all mientras inventarias los envíos, y a -all cuando la lista esté cerrada.'
            : 'Change it to ~all while you inventory senders, and to -all once the list is closed.',
        ),
      );
    }
    for (const issue of spf.issues) {
      if (issue.code === 'void_include') {
        observations.push(
          obs(
            locale,
            `spf-void-${issue.target ?? 'include'}`,
            'medium',
            es
              ? `El include ${issue.target} no tiene SPF`
              : `Include ${issue.target} has no SPF record`,
            es
              ? 'Una consulta vacía puede hacer que los receptores fallen todo el SPF, incluso el correo legítimo.'
              : 'A void lookup can make receivers fail the whole SPF check, including legitimate mail.',
            es
              ? `Quita include:${issue.target} o reemplázalo por el host que ese proveedor documenta hoy.`
              : `Remove include:${issue.target} or replace it with the host that vendor documents today.`,
          ),
        );
      }
      if (issue.code === 'lookup_limit') {
        observations.push(
          obs(
            locale,
            'spf-lookups',
            'high',
            es ? 'SPF supera el límite de 10 consultas' : 'SPF is over the 10-lookup limit',
            es
              ? 'Los receptores dejan de evaluar el registro y el correo legítimo puede fallar.'
              : 'Receivers stop evaluating the record and legitimate mail can fail.',
            es
              ? 'Achica los include. Saca proveedores que ya no envían. No agregues otro include “por si acaso”.'
              : 'Shorten the includes. Remove vendors that no longer send. Do not add another include “just in case.”',
          ),
        );
      }
    }
  } else if (spf.availability === 'missing') {
    observations.push(
      obs(
        locale,
        'spf-missing',
        'critical',
        es ? 'SPF no está publicado' : 'SPF is not published',
        es
          ? 'No hay lista de servidores autorizados a enviar como el dominio.'
          : 'There is no list of servers allowed to send as the domain.',
        es
          ? 'Publica un TXT v=spf1 con los include de los sistemas que sí envían, y cierra con ~all hasta que la lista esté completa.'
          : 'Publish a v=spf1 TXT with includes for the systems that really send, and close it with ~all until the list is complete.',
      ),
    );
  } else if (spf.availability === 'multiple') {
    observations.push(
      obs(
        locale,
        'spf-multiple',
        'high',
        es ? 'Hay más de un registro SPF' : 'More than one SPF record is published',
        es ? 'Dos TXT v=spf1 son un error permanente para los receptores.' : 'Two v=spf1 TXT records are a permanent error for receivers.',
        es ? 'Deja un solo registro SPF en el dominio.' : 'Leave a single SPF record on the domain.',
      ),
    );
  }

  const dkimResult: ProtocolResult = {
    id: 'dkim',
    name: t.dkimName,
    status: 'fail',
    statusLabel: t.notFound,
    summary: '',
    record: null,
    details: [],
  };
  if (dkim.availability === 'error') {
    dkimResult.status = 'unknown';
    dkimResult.statusLabel = t.unreadable;
    dkimResult.summary = es
      ? 'No pudimos leer los selectores DKIM en este intento.'
      : 'We could not read DKIM selectors on this attempt.';
  } else if (dkim.hits.length > 0) {
    score += 14;
    dkimResult.status = 'pass';
    dkimResult.statusLabel = t.valid;
    const names = dkim.hits.map((hit) => hit.selector).join(', ');
    dkimResult.summary = `${t.selectorsFound} ${names}.`;
    dkimResult.record = dkim.hits[0].record;
    dkimResult.details = dkim.hits.map((hit) => `${hit.selector}._domainkey: ${hit.record}`);
  } else {
    dkimResult.summary = `${t.selectorsMiss}.`;
    dkimResult.details.push(
      es
        ? `Selectores consultados: ${selectors.join(', ')}. Un selector propio que no esté en esta lista no aparece aquí.`
        : `Selectors checked: ${selectors.join(', ')}. A custom selector outside this list will not show up here.`,
    );
    observations.push(
      obs(
        locale,
        'dkim-not-found',
        'high',
        es ? 'DKIM no apareció en los selectores consultados' : 'DKIM was not found at the selectors we checked',
        es
          ? 'Sin una firma alineada, DMARC depende solo de SPF. El reenvío rompe SPF seguido.'
          : 'Without an aligned signature, DMARC depends on SPF alone. Forwarding breaks SPF often.',
        es
          ? 'Publica la clave del selector con el que firma cada plataforma (selector1 y selector2 en Microsoft 365, google en Google Workspace, protonmail en Proton). Si el selector tiene otro nombre, agrégalo y vuelve a analizar.'
          : 'Publish the key for the selector each platform signs with (selector1 and selector2 on Microsoft 365, google on Google Workspace, protonmail on Proton). If the selector has another name, add it and analyze again.',
      ),
    );
  }

  const bimiTxt = bimiRes.ok
    ? answersOf(bimiRes, 'TXT').find((row) => /^v=bimi1/i.test(row)) ?? null
    : null;
  const bimiTags = bimiTxt ? tagMap(bimiTxt) : null;
  const bimiLogo = bimiTags?.get('l') ?? '';
  const bimi: ProtocolResult = {
    id: 'bimi',
    name: t.bimiName,
    status: bimiRes.ok ? (bimiTxt ? 'pass' : 'fail') : 'unknown',
    statusLabel: !bimiRes.ok ? t.unreadable : bimiTxt ? t.valid : t.notFound,
    summary: !bimiRes.ok
      ? es
        ? 'No pudimos leer BIMI en este intento.'
        : 'We could not read BIMI on this attempt.'
      : bimiTxt
        ? bimiLogo
          ? t.bimiLogo
          : t.bimiNoLogo
        : es
          ? 'No hay registro BIMI. El logo de la marca no se muestra junto al mensaje.'
          : 'No BIMI record. The brand logo will not show beside the message.',
    record: bimiTxt,
    details: bimiTags?.get('a') ? [`a=${bimiTags.get('a')}`] : [],
  };
  if (bimiTxt && bimiLogo) score += 2;

  let mtaPolicy: string | null = null;
  const mtaTxt = mtaRes.ok ? answersOf(mtaRes, 'TXT').find((row) => /^v=stsv1/i.test(row)) ?? null : null;
  if (mtaTxt) {
    const body = await fetchMtaStsPolicy(domain);
    mtaPolicy = policyMode(body);
    if (mtaPolicy === 'enforce') score += 6;
    else if (mtaPolicy === 'testing') score += 3;
    else score += 1;
  }
  const mta: ProtocolResult = {
    id: 'mta-sts',
    name: 'MTA-STS',
    status: 'fail',
    statusLabel: t.notFound,
    summary: '',
    record: mtaTxt,
    details: [],
  };
  if (!mtaRes.ok) {
    mta.status = 'unknown';
    mta.statusLabel = t.unreadable;
    mta.summary = es ? 'No pudimos leer MTA-STS en este intento.' : 'We could not read MTA-STS on this attempt.';
  } else if (!mtaTxt) {
    mta.summary = es
      ? 'No hay política MTA-STS. Un atacante en la ruta puede intentar bajar el cifrado del correo entrante.'
      : 'No MTA-STS policy. An attacker on the path can try to strip encryption from inbound mail.';
    observations.push(
      obs(
        locale,
        'mta-sts-missing',
        'high',
        es ? 'MTA-STS no está publicado' : 'MTA-STS is not set up',
        es
          ? 'El correo entrante puede negociar sin TLS si alguien intercepta la conexión SMTP.'
          : 'Inbound mail can negotiate without TLS if someone intercepts the SMTP connection.',
        es
          ? 'Publica _mta-sts como v=STSv1 y un archivo en https://mta-sts.' +
            domain +
            '/.well-known/mta-sts.txt con mode=enforce cuando los MX coincidan. Publica también TLS-RPT en _smtp._tls.'
          : 'Publish _mta-sts as v=STSv1 and a file at https://mta-sts.' +
            domain +
            '/.well-known/mta-sts.txt with mode=enforce once the MX hosts match. Publish TLS-RPT at _smtp._tls as well.',
      ),
    );
  } else if (!mtaPolicy) {
    mta.status = 'warn';
    mta.statusLabel = t.error;
    mta.summary = t.mtaFetchFail;
  } else {
    mta.status = mtaPolicy === 'enforce' ? 'pass' : 'warn';
    mta.statusLabel = mtaPolicy === 'enforce' ? t.valid : t.error;
    mta.summary = `${t.mtaMode}: ${mtaPolicy}.`;
    mta.details.push(`${t.mtaMode}: ${mtaPolicy}`);
    if (mtaPolicy !== 'enforce') {
      observations.push(
        obs(
          locale,
          'mta-sts-testing',
          'medium',
          es ? `MTA-STS está en ${mtaPolicy}` : `MTA-STS is in ${mtaPolicy} mode`,
          es
            ? 'Testing no obliga a los emisores a usar TLS.'
            : 'Testing does not require senders to use TLS.',
          es
            ? 'Cuando los MX del archivo coincidan con los MX reales, cambia mode a enforce.'
            : 'When the MX hosts in the file match the live MX records, change mode to enforce.',
        ),
      );
    }
  }

  const tlsTxt = tlsRes.ok
    ? answersOf(tlsRes, 'TXT').find((row) => /^v=tlsrptv1/i.test(row)) ?? null
    : null;
  const tlsRua = tlsTxt ? tagMap(tlsTxt).get('rua') ?? '' : '';
  if (tlsTxt) score += 4;
  const tls: ProtocolResult = {
    id: 'tls-rpt',
    name: 'TLS-RPT',
    status: !tlsRes.ok ? 'unknown' : tlsTxt ? 'pass' : 'fail',
    statusLabel: !tlsRes.ok ? t.unreadable : tlsTxt ? t.valid : t.notFound,
    summary: !tlsRes.ok
      ? es
        ? 'No pudimos leer TLS-RPT en este intento.'
        : 'We could not read TLS-RPT on this attempt.'
      : tlsTxt
        ? tlsRua
          ? `${t.tlsRua} ${tlsRua}.`
          : es
            ? 'El registro existe y no indica a dónde enviar los informes.'
            : 'The record exists and does not say where to send reports.'
        : es
          ? 'No hay TLS-RPT. No llegan informes cuando el TLS del correo entrante falla.'
          : 'No TLS-RPT. You will not get reports when inbound mail TLS fails.',
    record: tlsTxt,
    details: [],
  };
  if (tlsRes.ok && !tlsTxt && mtaTxt) {
    observations.push(
      obs(
        locale,
        'tls-rpt-missing',
        'medium',
        es ? 'TLS-RPT no está publicado' : 'TLS-RPT is not published',
        es
          ? 'MTA-STS puede estar activo y no vas a ver los fallos de entrega cifrada.'
          : 'MTA-STS can be on and you still will not see encrypted-delivery failures.',
        es
          ? 'Publica un TXT en _smtp._tls con v=TLSRPTv1 y un rua=mailto:.'
          : 'Publish a TXT at _smtp._tls with v=TLSRPTv1 and a rua=mailto:.',
      ),
    );
  }

  const mx = mxRes.ok
    ? answersOf(mxRes, 'MX')
        .map((row) => {
          const match = row.match(/^(\d+)\s+(\S+)$/);
          if (!match) return null;
          return { priority: Number.parseInt(match[1], 10), host: match[2].replace(/\.$/, '') };
        })
        .filter((row): row is { priority: number; host: string } => Boolean(row))
        .sort((a, b) => a.priority - b.priority)
    : [];
  if (mxRes.ok && mx.length === 0) {
    observations.push(
      obs(
        locale,
        'mx-missing',
        'medium',
        es ? 'No hay registros MX' : 'No MX records are published',
        es ? 'Este dominio no anuncia a dónde entregar el correo.' : 'This domain does not announce where to deliver mail.',
        es
          ? 'Publica los MX del proveedor de correo si el dominio debe recibir mensajes.'
          : 'Publish the mail host’s MX records if this domain should receive messages.',
      ),
    );
  }

  const dnssecRegistrar = dsRes.ok && answersOf(dsRes, 'DS').length > 0;
  const dnssecNs = dnskeyRes.ok && answersOf(dnskeyRes, 'DNSKEY').length > 0;
  if (dnssecRegistrar && dnssecNs) score += 2;

  const order: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
  observations.sort((a, b) => order[a.severity] - order[b.severity]);

  const bounded = Math.max(0, Math.min(100, score));
  const grade = gradeFor(bounded);
  const summaryNotes = observations.slice(0, 3).map((item) => item.title.replace(/\.$/, '') + '.');

  return {
    domain,
    checkedAt: new Date().toISOString(),
    score: bounded,
    grade,
    gradeLabel: gradeLabel(locale, grade),
    summary: buildSummary(locale, domain, bounded, grade, summaryNotes),
    outgoing: [dmarc, spfResult, dkimResult, bimi],
    incoming: [mta, tls],
    dns: {
      a: aRes.ok ? answersOf(aRes, 'A') : [],
      aaaa: aaaaRes.ok ? answersOf(aaaaRes, 'AAAA') : [],
      ns: nsRes.ok ? answersOf(nsRes, 'NS').map((host) => host.replace(/\.$/, '')) : [],
      mx,
      empty: t.empty,
      dnssec: {
        registrar: dnssecRegistrar,
        nameservers: dnssecNs,
        validated: Boolean(aRes.ad),
        registrarLabel: dnssecRegistrar ? t.dnssecOn : t.dnssecOff,
        nameserversLabel: dnssecNs ? t.dnssecOn : t.dnssecOff,
        validatedLabel: aRes.ad ? t.validated : t.notValidated,
      },
    },
    observations,
    selectorsChecked: selectors,
  };
}

function spfProtocol(
  locale: EmailAuthLocale,
  spf: SpfWalk,
  t: (typeof phrases)['en'],
): ProtocolResult {
  const es = locale === 'es';
  const base: ProtocolResult = {
    id: 'spf',
    name: t.spfName,
    status: 'fail',
    statusLabel: t.notFound,
    summary: '',
    record: spf.record,
    details: [],
  };
  if (spf.availability === 'error') {
    return {
      ...base,
      status: 'unknown',
      statusLabel: t.unreadable,
      summary: es ? 'No pudimos leer el SPF en este intento.' : 'We could not read SPF on this attempt.',
    };
  }
  if (spf.availability === 'missing') {
    return {
      ...base,
      summary: es
        ? 'No hay un registro SPF en el dominio.'
        : 'No SPF record is published on the domain.',
    };
  }
  if (spf.availability === 'multiple') {
    return {
      ...base,
      status: 'warn',
      statusLabel: t.error,
      summary: es ? 'Hay más de un TXT v=spf1.' : 'More than one v=spf1 TXT is published.',
    };
  }
  const main = spf.lookupCount - spf.nestedLookups;
  const qualifier =
    spf.qualifier === 'fail'
      ? '-all'
      : spf.qualifier === 'softfail'
        ? '~all'
        : spf.qualifier === 'neutral'
          ? '?all'
          : spf.qualifier === 'pass'
            ? '+all'
            : es
              ? 'sin all'
              : 'no all';
  const dirty = spf.issues.length > 0 || spf.qualifier === 'pass' || spf.qualifier === 'none';
  base.status = dirty ? 'warn' : 'pass';
  base.statusLabel = dirty ? t.error : t.valid;
  base.summary = es
    ? `${t.lookups}: ${spf.lookupCount}/10 (${main} en el registro, ${spf.nestedLookups} anidadas). Cierra con ${qualifier}.`
    : `${t.lookups}: ${spf.lookupCount}/10 (${main} on the record, ${spf.nestedLookups} nested). Ends with ${qualifier}.`;
  base.details.push(base.summary);
  for (const issue of spf.issues) {
    if (issue.code === 'void_include') {
      base.details.push(
        es
          ? `include:${issue.target} no publica SPF (consulta vacía).`
          : `include:${issue.target} publishes no SPF (void lookup).`,
      );
    } else if (issue.code === 'lookup_limit') {
      base.details.push(
        es ? 'La caminata se detuvo al llegar a 10 consultas.' : 'The walk stopped at the 10-lookup ceiling.',
      );
    } else if (issue.code === 'dns_error' && issue.target) {
      base.details.push(
        es
          ? `No pudimos leer el SPF de ${issue.target}.`
          : `We could not read SPF at ${issue.target}.`,
      );
    }
  }
  return base;
}
