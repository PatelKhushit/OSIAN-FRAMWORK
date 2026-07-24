import { ToggleGroup as RadixToggleGroup } from 'radix-ui';
import { cn } from '../../lib/utils.js';

export default function ToggleGroup({ type = 'single', value, onValueChange, className, children, ...props }) {
  return (
    <RadixToggleGroup.Root type={type} value={value} onValueChange={onValueChange} className={cn('flex flex-wrap gap-2', className)} {...props}>
      {children}
    </RadixToggleGroup.Root>
  );
}

export function ToggleGroupItem({ value, children, className, ...props }) {
  return (
    <RadixToggleGroup.Item
      value={value}
      className={cn(
        'focus-glow rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground-secondary transition hover:border-white/25 data-[state=on]:border-white/40 data-[state=on]:bg-white/10 data-[state=on]:text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </RadixToggleGroup.Item>
  );
}
