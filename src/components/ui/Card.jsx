import { cn } from '../../lib/utils.js';

export default function Card({ as: Component = 'div', className, children, ...props }) {
  return (
    <Component className={cn('rounded-3xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/20 transition duration-200', className)} {...props}>
      {children}
    </Component>
  );
}
