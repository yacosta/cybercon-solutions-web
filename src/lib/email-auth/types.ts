export type EmailAuthLocale = 'en' | 'es';
export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type ProtocolStatus = 'pass' | 'warn' | 'fail' | 'unknown';

export interface Observation {
  id: string;
  severity: Severity;
  severityLabel: string;
  title: string;
  impact: string;
  fix: string;
}

export interface ProtocolResult {
  id: 'dmarc' | 'spf' | 'dkim' | 'bimi' | 'mta-sts' | 'tls-rpt';
  name: string;
  status: ProtocolStatus;
  statusLabel: string;
  summary: string;
  record: string | null;
  details: string[];
}

export interface MxRecord {
  host: string;
  priority: number;
}

export interface EmailAuthReport {
  domain: string;
  checkedAt: string;
  score: number;
  grade: LetterGrade;
  gradeLabel: string;
  summary: string;
  outgoing: ProtocolResult[];
  incoming: ProtocolResult[];
  dns: {
    a: string[];
    aaaa: string[];
    ns: string[];
    mx: MxRecord[];
    empty: string;
    dnssec: {
      registrar: boolean;
      nameservers: boolean;
      validated: boolean;
      registrarLabel: string;
      nameserversLabel: string;
      validatedLabel: string;
    };
  };
  observations: Observation[];
  selectorsChecked: string[];
  sample?: boolean;
}
