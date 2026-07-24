import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function Input({ label, error, className, id, type, ...props }) {
  const [revealed, setRevealed] = useState(false);
  const inputId = id || props.name;
  const isPassword = type === 'password';

  return (
    <label className="block text-sm text-foreground-secondary" htmlFor={inputId}>
      {label}
      <div className="relative mt-2">
        <input
          id={inputId}
          type={isPassword && revealed ? 'text' : type}
          className={cn(
            'focus-glow w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground-muted disabled:cursor-not-allowed disabled:opacity-50',
            isPassword && 'pr-11',
            error && 'border-red-500/50',
            className
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            tabIndex={-1}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="focus-glow absolute right-3 top-1/2 -translate-y-1/2 rounded text-foreground-muted transition hover:text-foreground"
          >
            {revealed ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}
