import { useCallback, useEffect, useState } from 'react';
import { Info, AlertTriangle, XCircle, ScrollText } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Select from '../../components/ui/Select.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
import { formatDate } from '../../lib/utils.js';
import * as logsApi from '../../api/logs.api.js';

const LEVEL_VARIANT = { info: 'default', warn: 'warning', error: 'danger' };
const LEVEL_ICON = { info: Info, warn: AlertTriangle, error: XCircle };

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
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Activity Logs</h1>
            <p className="mt-2 text-sm text-foreground-secondary">Audit trail of authentication, content, and moderation events.</p>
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
      </Reveal>

      <div className="mt-6 space-y-2">
        {logs === null ? (
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14" />)
        ) : logs.length === 0 ? (
          <EmptyState icon={ScrollText} title="No log entries found" description="Try a different level filter." />
        ) : (
          <Stagger mode="mount" itemKey={logs.map((l) => l._id).join(',')} className="space-y-2">
            {logs.map((log) => {
              const LevelIcon = LEVEL_ICON[log.level] || Info;
              return (
                <StaggerItem key={log._id}>
                  <Card glow={false} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <Badge variant={LEVEL_VARIANT[log.level]}>
                        <LevelIcon className="mr-1 h-3 w-3" aria-hidden="true" />
                        {log.level}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium text-foreground">{log.action}</p>
                        <p className="text-xs text-foreground-muted">
                          {log.message}
                          {log.user?.username ? ` • ${log.user.username}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-foreground-muted">{formatDate(log.createdAt)}</span>
                  </Card>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
