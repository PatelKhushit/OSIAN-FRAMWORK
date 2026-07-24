import { Heart } from 'lucide-react';
import { useAuth } from '../contexts/auth.jsx';
import { cn } from '../lib/utils.js';

export default function FavoriteButton({ isFavorite, onToggle, className }) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        onToggle?.();
      }}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={isFavorite}
      className={cn('focus-glow rounded-full p-1 transition', isFavorite ? 'text-foreground' : 'text-foreground-muted hover:text-foreground', className)}
    >
      <Heart className="h-5 w-5" fill={isFavorite ? 'currentColor' : 'none'} />
    </button>
  );
}
