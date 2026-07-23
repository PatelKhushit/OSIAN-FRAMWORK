import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Select from '../../components/ui/Select.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { formatCompactNumber } from '../../lib/utils.js';
import * as analyticsApi from '../../api/analytics.api.js';

const SORT_OPTIONS = [
  { value: 'viewCount', label: 'Views' },
  { value: 'clickCount', label: 'Clicks' },
  { value: 'favoriteCount', label: 'Favorites' },
  { value: 'avgRating', label: 'Rating' },
];

export default function AdminAnalytics() {
  const [sortBy, setSortBy] = useState('viewCount');
  const [toolStats, setToolStats] = useState(null);
  const [growth, setGrowth] = useState(null);

  useEffect(() => {
    analyticsApi
      .getToolAnalytics({ sortBy, limit: 10 })
      .then((res) => setToolStats(res.data))
      .catch(() => setToolStats([]));
  }, [sortBy]);

  useEffect(() => {
    analyticsApi
      .getUserGrowth({ days: 30 })
      .then((res) => setGrowth(res.data))
      .catch(() => setGrowth([]));
  }, []);

  const maxGrowth = growth && growth.length ? Math.max(...growth.map((g) => g.count)) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Analytics</h1>
        <p className="mt-2 text-sm text-slate-400">Tool performance and user growth over time.</p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-white">Signups — last 30 days</h2>
        {growth === null ? (
          <Skeleton className="mt-4 h-32" />
        ) : growth.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No signups in this window.</p>
        ) : (
          <div className="mt-6 flex h-32 items-end gap-1">
            {growth.map((point) => (
              <div
                key={point.date}
                className="flex-1 rounded-t bg-cyan-500/60"
                style={{ height: `${Math.max(4, (point.count / maxGrowth) * 100)}%` }}
                title={`${point.date}: ${point.count}`}
              />
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">Top tools</h2>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="max-w-xs">
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="text-slate-500">
                <th className="py-2">Tool</th>
                <th className="py-2">Views</th>
                <th className="py-2">Clicks</th>
                <th className="py-2">Favorites</th>
                <th className="py-2">Rating</th>
              </tr>
            </thead>
            <tbody>
              {toolStats === null ? (
                <tr>
                  <td colSpan={5} className="py-4">
                    <Skeleton className="h-8" />
                  </td>
                </tr>
              ) : (
                toolStats.map((tool) => (
                  <tr key={tool._id} className="border-t border-slate-800 text-slate-300">
                    <td className="py-3 font-medium text-white">{tool.name}</td>
                    <td className="py-3">{formatCompactNumber(tool.viewCount)}</td>
                    <td className="py-3">{formatCompactNumber(tool.clickCount)}</td>
                    <td className="py-3">{formatCompactNumber(tool.favoriteCount)}</td>
                    <td className="py-3">{tool.avgRating?.toFixed(1) ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
