import { cn } from '../../lib/utils.js';

const VARIANTS = {
  default: 'border-slate-700 bg-slate-900/70 text-slate-300',
  cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  danger: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

export default function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold', VARIANTS[variant] || VARIANTS.default, className)}>
      {children}
    </span>
  );
}
