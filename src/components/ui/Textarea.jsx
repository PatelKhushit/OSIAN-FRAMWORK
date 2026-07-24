import { cn } from '../../lib/utils.js';

export default function Textarea({ label, error, className, id, rows = 4, ...props }) {
  const inputId = id || props.name;
  return (
    <label className="block text-sm text-foreground-secondary" htmlFor={inputId}>
      {label}
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'focus-glow mt-2 w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground-muted disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red-500/50',
          className
        )}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}
