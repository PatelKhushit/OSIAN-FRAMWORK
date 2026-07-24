import { cn } from '../../lib/utils.js';

export default function Skeleton({ className }) {
  return (
    <div
      className={cn('animate-shimmer rounded-2xl bg-surface bg-[length:200%_100%] motion-reduce:animate-none', className)}
      style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)' }}
    />
  );
}
