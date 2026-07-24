import { Checkbox as RadixCheckbox } from 'radix-ui';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function Checkbox({ checked, onCheckedChange, label, id, className }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground-secondary">
      <RadixCheckbox.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          'focus-glow flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border bg-surface transition data-[state=checked]:border-foreground data-[state=checked]:bg-foreground',
          className
        )}
      >
        <RadixCheckbox.Indicator>
          <Check className="h-3 w-3 text-background" />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {label}
    </label>
  );
}
