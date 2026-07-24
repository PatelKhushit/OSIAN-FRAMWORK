import { cn } from '../../lib/utils.js';

// "cyan" is kept as a variant name for zero call-site churn, remapped to a
// white/glow "premium" treatment (the palette no longer has cyan in it).
// success/warning/danger keep a minor, deliberate exception to "accent =
// white only" — admin status chips (review moderation, log levels) need to
// stay scannable, same approach Linear/Vercel use in otherwise-monochrome UIs.
const VARIANTS = {
  default: 'border-border bg-white/[0.03] text-foreground-secondary',
  cyan: 'border-white/30 bg-white/10 text-foreground shadow-[0_0_12px_rgba(255,255,255,0.15)]',
  success: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
  danger: 'border-red-500/25 bg-red-500/10 text-red-300',
};

export default function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold', VARIANTS[variant] || VARIANTS.default, className)}>
      {children}
    </span>
  );
}
