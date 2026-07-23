import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { useAuth } from '../../contexts/auth.jsx';
import * as favoritesApi from '../../api/favorites.api.js';
import * as historyApi from '../../api/history.api.js';

export default function DashboardHome() {
  const { user } = useAuth();
  const [favoritesCount, setFavoritesCount] = useState(null);
  const [recentHistory, setRecentHistory] = useState(null);

  useEffect(() => {
    favoritesApi
      .listFavorites({ limit: 1 })
      .then((res) => setFavoritesCount(res.pagination?.totalItems ?? 0))
      .catch(() => setFavoritesCount(0));
    historyApi
      .getHistory({ limit: 5 })
      .then((res) => setRecentHistory(res.data || []))
      .catch(() => setRecentHistory([]));
  }, []);

  return (
    <div className="space-y-8">
      <Card className="rounded-[2rem] p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Welcome back</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">{user?.username}</h1>
        <p className="mt-2 text-sm text-slate-400">Role: {user?.role === 'admin' ? 'Administrator' : 'Analyst'}</p>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Favorites</p>
          <p className="mt-3 text-3xl font-bold text-white">{favoritesCount === null ? <Skeleton className="h-9 w-16" /> : favoritesCount}</p>
          <Link to="/dashboard/favorites" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
            Manage favorites →
          </Link>
        </Card>
        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Recently visited</p>
          {recentHistory === null ? (
            <Skeleton className="mt-3 h-9 w-full" />
          ) : recentHistory.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No tools visited yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentHistory.slice(0, 5).map((entry) => (
                <li key={entry.tool._id}>
                  <Link to={`/tools/${entry.tool.slug}`} className="text-sm text-slate-300 hover:text-cyan-300">
                    {entry.tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link to="/dashboard/history" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
            View full history →
          </Link>
        </Card>
      </div>
    </div>
  );
}
