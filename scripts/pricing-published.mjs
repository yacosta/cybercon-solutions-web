/**
 * Read PRICING_PUBLISHED from src/data/pricing.ts without a TypeScript loader.
 * Fail closed: a missing or unreadable flag means prices stay out of the sitemap.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function pricingPublished() {
  try {
    const file = fileURLToPath(new URL('../src/data/pricing.ts', import.meta.url));
    const text = readFileSync(file, 'utf8');
    const match = text.match(/export const PRICING_PUBLISHED\s*=\s*(true|false)\b/);
    return match?.[1] === 'true';
  } catch {
    return false;
  }
}

export const UNPUBLISHED_PRICING_PATHS = ['/pricing/', '/es/pricing/'];
