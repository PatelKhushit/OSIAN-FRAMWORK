import { useRef } from 'react';
import { cn } from '../../lib/utils.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

// Cursor-tracked hover glow via raw CSS custom properties (not Motion) — this
// effect has no eased destination to animate toward, it just needs to track
// the cursor every frame, so a direct DOM write is cheaper than routing
// through Motion's value/diffing system.
export default function Card({ as: Component = 'div', className, children, glow = true, ...props }) {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleMouseMove = (event) => {
    if (!glow || prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    ref.current.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <Component
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-black/20 transition-all duration-300',
        glow && 'hover:-translate-y-0.5 hover:border-white/15',
        className
      )}
      {...props}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.06), transparent 70%)' }}
        />
      )}
      <div className="relative">{children}</div>
    </Component>
  );
}
