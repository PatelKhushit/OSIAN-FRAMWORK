import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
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
      <Reveal>
        <Card glow={false} className="p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Welcome back</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{user?.username}</h1>
          <p className="mt-2 text-sm text-foreground-secondary">Role: {user?.role === 'admin' ? 'Administrator' : 'Analyst'}</p>
        </Card>
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2">
        <Reveal>
          <Card>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Favorites</p>
            <p className="mt-3 text-3xl font-semibold text-foreground">{favoritesCount === null ? <Skeleton className="h-9 w-16" /> : favoritesCount}</p>
            <Link to="/dashboard/favorites" className="focus-glow mt-4 flex w-fit items-center gap-1 rounded text-sm font-semibold text-foreground-secondary transition hover:text-foreground">
              Manage favorites <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </Reveal>
        <Reveal>
          <Card>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Recently visited</p>
            {recentHistory === null ? (
              <Skeleton className="mt-3 h-9 w-full" />
            ) : recentHistory.length === 0 ? (
              <p className="mt-3 text-sm text-foreground-secondary">No tools visited yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {recentHistory.slice(0, 5).map((entry) => (
                  <li key={entry.tool._id}>
                    <Link to={`/tools/${entry.tool.slug}`} className="focus-glow rounded text-sm text-foreground-secondary transition hover:text-foreground">
                      {entry.tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/dashboard/history" className="focus-glow mt-4 flex w-fit items-center gap-1 rounded text-sm font-semibold text-foreground-secondary transition hover:text-foreground">
              View full history <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
