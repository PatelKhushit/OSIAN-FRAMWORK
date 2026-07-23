import { useAuth } from '../contexts/auth.jsx';

export default function FavoriteButton({ isFavorite, onToggle, className = '' }) {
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
      className={`text-xl leading-none transition ${isFavorite ? 'text-rose-400' : 'text-slate-600 hover:text-rose-400'} ${className}`}
    >
      {isFavorite ? '♥' : '♡'}
    </button>
  );
}
