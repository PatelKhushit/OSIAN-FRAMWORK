import { cn } from '../../lib/utils.js';

export default function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-2xl bg-slate-800/60', className)} />;
}
