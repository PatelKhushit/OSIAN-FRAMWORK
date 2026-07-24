import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Wrench, FolderTree, Heart, ArrowUpRight } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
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
    return <p className="text-sm text-red-400">Unable to load analytics overview.</p>;
  }

  const stats = overview
    ? [
        { label: 'Total Users', value: overview.totals.users, icon: Users },
        { label: 'Total Tools', value: overview.totals.tools, icon: Wrench },
        { label: 'Categories', value: overview.totals.categories, icon: FolderTree },
        { label: 'Favorites', value: overview.totals.favorites, icon: Heart },
      ]
    : [];

  return (
    <div className="space-y-8">
      <Reveal>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-foreground-secondary">Platform-wide statistics at a glance.</p>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overview === null ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <Stagger mode="mount" itemKey="loaded" className="contents">
            {stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <Card>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-foreground-secondary">{stat.label}</p>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-white/[0.03]">
                      <stat.icon className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 text-3xl font-semibold text-foreground">{formatCompactNumber(stat.value)}</p>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      {overview && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Reveal>
            <Card className="h-full">
              <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground-muted">Review queue</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-foreground-secondary">Pending</span>
                  <Badge variant="warning">{overview.reviewStatusCounts.pending}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-secondary">Approved</span>
                  <Badge variant="success">{overview.reviewStatusCounts.approved}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-secondary">Rejected</span>
                  <Badge variant="danger">{overview.reviewStatusCounts.rejected}</Badge>
                </div>
              </div>
              <Link
                to="/admin/reviews"
                className="focus-glow mt-4 inline-flex items-center gap-1 rounded text-sm text-foreground transition hover:text-foreground/80"
              >
                Moderate reviews <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>

          <Reveal>
            <Card className="h-full">
              <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground-muted">Top viewed tools</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {overview.topViewedTools.map((tool) => (
                  <li key={tool._id} className="flex justify-between text-foreground-secondary">
                    <span>{tool.name}</span>
                    <span className="text-foreground-muted">{formatCompactNumber(tool.viewCount)}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/admin/analytics"
                className="focus-glow mt-4 inline-flex items-center gap-1 rounded text-sm text-foreground transition hover:text-foreground/80"
              >
                View full analytics <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>

          <Reveal>
            <Card className="h-full">
              <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground-muted">Recent signups</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {overview.recentUsers.map((u) => (
                  <li key={u._id} className="flex justify-between text-foreground-secondary">
                    <span>{u.username}</span>
                    <span className="text-foreground-muted">{formatDate(u.createdAt)}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/admin/users"
                className="focus-glow mt-4 inline-flex items-center gap-1 rounded text-sm text-foreground transition hover:text-foreground/80"
              >
                Manage users <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </Reveal>
        </div>
      )}
    </div>
  );
}
