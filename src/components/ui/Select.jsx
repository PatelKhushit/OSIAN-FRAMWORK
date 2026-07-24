import { Children, isValidElement } from 'react';
import { Select as RadixSelect } from 'radix-ui';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../lib/utils.js';

// Radix Select forbids an empty-string item value (it reserves '' to mean
// "nothing selected"), but several call sites use <option value=""> for an
// "All" choice — the native <select> pattern this component used to wrap.
// This sentinel round-trips '' <-> a real value at the adapter boundary so
// every external call site (value/onChange/<option>) stays unchanged.
const EMPTY_VALUE_SENTINEL = '__blackvault_empty__';

function extractOptions(children) {
  const options = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === 'option') {
      const rawValue = child.props.value ?? '';
      options.push({
        value: rawValue === '' ? EMPTY_VALUE_SENTINEL : String(rawValue),
        label: child.props.children,
        disabled: child.props.disabled,
      });
    }
  });
  return options;
}

export default function Select({ label, error, className, id, value, onChange, children, placeholder, disabled, required, name }) {
  const options = extractOptions(children);
  const selectId = id || name;
  const radixValue = value === '' || value === undefined || value === null ? EMPTY_VALUE_SENTINEL : String(value);

  const handleValueChange = (newValue) => {
    onChange?.({ target: { value: newValue === EMPTY_VALUE_SENTINEL ? '' : newValue } });
  };

  return (
    <label className="block text-sm text-foreground-secondary" htmlFor={selectId}>
      {label}
      <RadixSelect.Root value={radixValue} onValueChange={handleValueChange} disabled={disabled} required={required} name={name}>
        <RadixSelect.Trigger
          id={selectId}
          className={cn(
            'focus-glow mt-2 flex w-full items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-red-500/50',
            className
          )}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon>
            <ChevronDown className="h-4 w-4 shrink-0 text-foreground-muted" />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={8}
            className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-border bg-background-secondary shadow-2xl shadow-black/50 animate-in fade-in-0 zoom-in-95"
          >
            <RadixSelect.Viewport className="p-1">
              {options.map((option) => (
                <RadixSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="focus-glow relative flex cursor-pointer select-none items-center rounded-xl py-2 pl-3 pr-8 text-sm text-foreground-secondary outline-none transition data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground data-[state=checked]:text-foreground"
                >
                  <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator className="absolute right-3 flex items-center">
                    <Check className="h-4 w-4" />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}
