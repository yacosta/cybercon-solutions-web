import { isPublicHostname } from '../security';

const DOH = 'https://cloudflare-dns.com/dns-query';

const TYPE_CODE = {
  A: 1,
  NS: 2,
  CNAME: 5,
  MX: 15,
  TXT: 16,
  AAAA: 28,
  DS: 43,
  DNSKEY: 48,
} as const;

export type DnsTypeName = keyof typeof TYPE_CODE;

export interface DnsAnswer {
  type: number;
  data: string;
}

export interface DnsResponse {
  ok: boolean;
  status: number;
  ad: boolean;
  answers: DnsAnswer[];
}

function decodeTxtData(data: string): string {
  const parts = [...data.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((match) =>
    match[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\'),
  );
  if (parts.length > 0) return parts.join('');
  return data.replace(/\.$/, '');
}

/** One DNS question via Cloudflare’s JSON resolver. `ok: false` means the lookup itself failed. */
export async function queryDns(name: string, type: DnsTypeName): Promise<DnsResponse> {
  const url = `${DOH}?name=${encodeURIComponent(name)}&type=${type}`;
  try {
    const res = await fetch(url, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, status: res.status, ad: false, answers: [] };
    const json = (await res.json()) as {
      Status?: number;
      AD?: boolean;
      Answer?: { type?: number; data?: string }[];
    };
    const answers = (json.Answer ?? [])
      .filter((row) => typeof row.type === 'number' && typeof row.data === 'string')
      .map((row) => ({
        type: row.type as number,
        data: row.type === TYPE_CODE.TXT ? decodeTxtData(row.data as string) : (row.data as string).replace(/\.$/, ''),
      }));
    return {
      ok: true,
      status: json.Status ?? 0,
      ad: Boolean(json.AD),
      answers,
    };
  } catch {
    return { ok: false, status: 0, ad: false, answers: [] };
  }
}

export function answersOf(response: DnsResponse, type: DnsTypeName): string[] {
  const code = TYPE_CODE[type];
  return response.answers.filter((row) => row.type === code).map((row) => row.data);
}

/** TXT at `name`, following a single CNAME when the resolver returns only the alias. */
export async function queryTxt(name: string): Promise<DnsResponse> {
  const first = await queryDns(name, 'TXT');
  if (!first.ok) return first;
  const txt = answersOf(first, 'TXT');
  if (txt.length > 0) return first;
  const cname = first.answers.find((row) => row.type === TYPE_CODE.CNAME)?.data;
  if (!cname || !isPublicHostname(cname)) return first;
  const second = await queryDns(cname, 'TXT');
  if (!second.ok) return second;
  return {
    ok: true,
    status: second.status,
    ad: first.ad || second.ad,
    answers: second.answers,
  };
}
