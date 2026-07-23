import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/auth.jsx';
import { useToast } from '../contexts/toast.jsx';
import * as favoritesApi from '../api/favorites.api.js';

// Loads the current user's favorite tool ids once and exposes optimistic
// isFavorite()/toggleFavorite() so any page rendering ToolCards can share it.
export function useFavorites() {
  const { user } = useAuth();
  const toast = useToast();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      setLoaded(true);
      return undefined;
    }
    let cancelled = false;
    favoritesApi
      .listFavorites({ limit: 60 })
      .then((res) => {
        if (cancelled) return;
        setFavoriteIds(new Set((res.data || []).map((tool) => tool._id)));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const isFavorite = useCallback((toolId) => favoriteIds.has(toolId), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (tool) => {
      if (!user) {
        toast.info('Sign in to save favorites.');
        return;
      }
      const currentlyFavorite = favoriteIds.has(tool._id);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (currentlyFavorite) next.delete(tool._id);
        else next.add(tool._id);
        return next;
      });
      try {
        if (currentlyFavorite) {
          await favoritesApi.removeFavorite(tool._id);
          toast.success(`Removed ${tool.name} from favorites`);
        } else {
          await favoritesApi.addFavorite(tool._id);
          toast.success(`Added ${tool.name} to favorites`);
        }
      } catch (error) {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (currentlyFavorite) next.add(tool._id);
          else next.delete(tool._id);
          return next;
        });
        toast.error(error.response?.data?.message || 'Unable to update favorites');
      }
    },
    [user, favoriteIds, toast]
  );

  return { isFavorite, toggleFavorite, loaded };
}

export default useFavorites;
