/**
 * First-party attribution + conversion helpers (consent-aware).
 * The landing snapshot is written only after analytics consent.
 * gtag events fire only when gtag is present (after that same consent).
 */
export { ATTRIBUTION_STORAGE_KEY } from './consent';

export type AttributionSnapshot = {
  firstLanding?: string;
  lastLanding?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  cta?: string;
  servicePage?: string;
  siteCheckCompleted?: boolean;
  breachCheckCompleted?: boolean;
};

const FUNNEL_EVENTS = [
  'assessment_started',
  'assessment_submitted',
  'assessment_delivery_success',
  'assessment_delivery_failed',
  'meeting_scheduler_opened',
  'meeting_booked',
  'phone_clicked',
  'email_clicked',
  'site_check_started',
  'site_check_completed',
  'breach_check_completed',
  'chat_lead_captured',
  'pricing_estimator_used',
  'pricing_estimate_submitted',
  'pricing_exact_quote_clicked',
] as const;

export type FunnelEvent = (typeof FUNNEL_EVENTS)[number];

export function isFunnelEvent(name: string): name is FunnelEvent {
  return (FUNNEL_EVENTS as readonly string[]).includes(name);
}
