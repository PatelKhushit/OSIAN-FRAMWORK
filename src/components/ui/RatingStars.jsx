import { useState } from 'react';
import { cn } from '../../lib/utils.js';

export default function RatingStars({ value = 0, onChange, size = 'md', readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  const displayValue = hovered || value;
  const sizeClass = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-1', sizeClass)} role={readOnly ? undefined : 'radiogroup'}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          onClick={() => !readOnly && onChange?.(star)}
          className={cn('transition', readOnly ? 'cursor-default' : 'cursor-pointer', star <= displayValue ? 'text-amber-400' : 'text-slate-700')}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
