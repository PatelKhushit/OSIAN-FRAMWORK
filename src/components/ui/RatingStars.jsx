import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function RatingStars({ value = 0, onChange, size = 'md', readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  const displayValue = hovered || value;
  const sizeClass = size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';

  return (
    <div
      className="inline-flex items-center gap-1"
      role={readOnly ? undefined : 'radiogroup'}
      aria-label={readOnly ? `Rated ${value} out of 5` : 'Rate this tool'}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          onClick={() => !readOnly && onChange?.(star)}
          className={cn('focus-glow rounded', readOnly ? 'cursor-default' : 'cursor-pointer')}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          aria-pressed={!readOnly ? star <= value : undefined}
        >
          <Star className={cn(sizeClass, 'transition-colors', star <= displayValue ? 'fill-foreground text-foreground' : 'fill-transparent text-foreground-muted')} />
        </button>
      ))}
    </div>
  );
}
