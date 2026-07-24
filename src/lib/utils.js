import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatCompactNumber(value) {
  return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
}

// Monochrome by design — pricing is an informational tag, not a status alert,
// so it stays within the "accent = white only" rule (unlike admin status
// badges, which keep a minor scannability exception — see Badge.jsx).
export const PRICING_BADGE_STYLES = {
  Free: 'border-white/15 bg-white/[0.03] text-foreground-secondary',
  Freemium: 'border-white/25 bg-white/[0.06] text-foreground',
  Paid: 'border-white/40 bg-white text-background',
  'Open Source': 'border-dashed border-white/25 bg-transparent text-foreground-secondary',
};
