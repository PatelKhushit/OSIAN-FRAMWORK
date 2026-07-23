import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { formatCompactNumber, formatDate } from '../../lib/utils.js';
import * as analyticsApi from '../../api/analytics.api.js';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then((res) => setOverview(res.data))
      .catch(() => setOverview(false));
  }, []);

  if (overview === false) {
    return <p className="text-sm text-rose-400">Unable to load analytics overview.</p>;
  }

  const stats = overview
    ? [
        { label: 'Total Users', value: overview.totals.users },
        { label: 'Total Tools', value: overview.totals.tools },
        { label: 'Categories', value: overview.totals.categories },
        { label: 'Favorites', value: overview.totals.favorites },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">Platform-wide statistics at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overview === null
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : stats.map((stat) => (
              <Card key={stat.label}>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-white">{formatCompactNumber(stat.value)}</p>
              </Card>
            ))}
      </div>

      {overview && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <h2 className="text-sm uppercase tracking-[0.3em] text-cyan-300">Review queue</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Pending</span>
                <Badge variant="warning">{overview.reviewStatusCounts.pending}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Approved</span>
                <Badge variant="success">{overview.reviewStatusCounts.approved}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rejected</span>
                <Badge variant="danger">{overview.reviewStatusCounts.rejected}</Badge>
              </div>
            </div>
            <Link to="/admin/reviews" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
              Moderate reviews →
            </Link>
          </Card>

          <Card>
            <h2 className="text-sm uppercase tracking-[0.3em] text-cyan-300">Top viewed tools</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {overview.topViewedTools.map((tool) => (
                <li key={tool._id} className="flex justify-between text-slate-300">
                  <span>{tool.name}</span>
                  <span className="text-slate-500">{formatCompactNumber(tool.viewCount)}</span>
                </li>
              ))}
            </ul>
            <Link to="/admin/analytics" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
              View full analytics →
            </Link>
          </Card>

          <Card>
            <h2 className="text-sm uppercase tracking-[0.3em] text-cyan-300">Recent signups</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {overview.recentUsers.map((u) => (
                <li key={u._id} className="flex justify-between text-slate-300">
                  <span>{u.username}</span>
                  <span className="text-slate-500">{formatDate(u.createdAt)}</span>
                </li>
              ))}
            </ul>
            <Link to="/admin/users" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
              Manage users →
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
