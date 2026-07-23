export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatCompactNumber(value) {
  return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
}

export const PRICING_BADGE_STYLES = {
  Free: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  Freemium: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  Paid: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  'Open Source': 'border-violet-500/40 bg-violet-500/10 text-violet-300',
};
