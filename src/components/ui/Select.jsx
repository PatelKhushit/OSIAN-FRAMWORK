import { cn } from '../../lib/utils.js';

export default function Select({ label, error, className, id, children, ...props }) {
  const inputId = id || props.name;
  return (
    <label className="block text-sm text-slate-300" htmlFor={inputId}>
      {label}
      <select
        id={inputId}
        className={cn(
          'mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500',
          error && 'border-rose-500/60',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-rose-400">{error}</span>}
    </label>
  );
}
