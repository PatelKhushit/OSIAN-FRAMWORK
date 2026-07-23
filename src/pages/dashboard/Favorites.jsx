import { useCallback, useEffect, useState } from 'react';
import ToolGrid from '../../components/ToolGrid.jsx';
import { useFavorites } from '../../hooks/useFavorites.js';
import * as favoritesApi from '../../api/favorites.api.js';

export default function Favorites() {
  const [tools, setTools] = useState(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  const load = useCallback(() => {
    favoritesApi
      .listFavorites({ limit: 60 })
      .then((res) => setTools(res.data || []))
      .catch(() => setTools([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (tool) => {
    await toggleFavorite(tool);
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">My Favorites</h1>
      <p className="mt-2 text-sm text-slate-400">Tools you&apos;ve bookmarked for quick access.</p>
      <div className="mt-6">
        <ToolGrid
          tools={tools}
          loading={tools === null}
          isFavorite={isFavorite}
          onToggleFavorite={handleToggle}
          emptyMessage="Browse the directory and tap the heart icon to save tools here."
        />
      </div>
    </div>
  );
}
