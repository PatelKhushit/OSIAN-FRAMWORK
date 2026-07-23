import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Select from '../../components/ui/Select.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import { formatDate } from '../../lib/utils.js';
import * as logsApi from '../../api/logs.api.js';

const LEVEL_VARIANT = { info: 'default', warn: 'warning', error: 'danger' };

export default function AdminLogs() {
  const [level, setLevel] = useState('');
  const [page, setPage] = useState(1);
  const [logs, setLogs] = useState(null);
  const [pagination, setPagination] = useState(null);

  const load = useCallback(() => {
    logsApi
      .listLogs({ level: level || undefined, page, limit: 20 })
      .then((res) => {
        setLogs(res.data);
        setPagination(res.pagination);
      })
      .catch(() => setLogs([]));
  }, [level, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Activity Logs</h1>
          <p className="mt-2 text-sm text-slate-400">Audit trail of authentication, content, and moderation events.</p>
        </div>
        <Select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        >
          <option value="">All levels</option>
          <option value="info">Info</option>
          <option value="warn">Warning</option>
          <option value="error">Error</option>
        </Select>
      </div>

      <div className="mt-6 space-y-2">
        {logs === null ? (
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14" />)
        ) : logs.length === 0 ? (
          <p className="text-sm text-slate-400">No log entries found.</p>
        ) : (
          logs.map((log) => (
            <Card key={log._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <Badge variant={LEVEL_VARIANT[log.level]}>{log.level}</Badge>
                <div>
                  <p className="text-sm font-medium text-white">{log.action}</p>
                  <p className="text-xs text-slate-500">
                    {log.message}
                    {log.user?.username ? ` • ${log.user.username}` : ''}
                  </p>
                </div>
              </div>
              <span className="text-xs text-slate-500">{formatDate(log.createdAt)}</span>
            </Card>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
