import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
import { useToast } from '../../contexts/toast.jsx';
import { formatDate } from '../../lib/utils.js';
import * as historyApi from '../../api/history.api.js';

export default function History() {
  const [entries, setEntries] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    historyApi
      .getHistory({ limit: 60 })
      .then((res) => setEntries(res.data || []))
      .catch(() => setEntries([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleClear = async () => {
    setConfirmOpen(false);
    try {
      await historyApi.clearHistory();
      toast.success('History cleared');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to clear history');
    }
  };

  return (
    <div>
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Recently Visited</h1>
            <p className="mt-2 text-sm text-foreground-secondary">Tools you&apos;ve launched from BlackVault.</p>
          </div>
          {entries && entries.length > 0 && (
            <Button variant="secondary" size="small" onClick={() => setConfirmOpen(true)}>
              Clear history
            </Button>
          )}
        </div>
      </Reveal>

      <div className="mt-6 space-y-3">
        {entries === null ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)
        ) : entries.length === 0 ? (
          <EmptyState icon={Clock} title="No history yet" description="Tools you visit will show up here for quick access later." />
        ) : (
          <Stagger mode="mount" itemKey={entries.map((e) => e.tool._id).join(',')} className="space-y-3">
            {entries.map((entry) => (
              <StaggerItem key={entry.tool._id}>
                <Card glow={false} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <Link to={`/tools/${entry.tool.slug}`} className="focus-glow rounded font-semibold text-foreground transition hover:text-foreground/80">
                      {entry.tool.name}
                    </Link>
                    <p className="mt-1 text-xs text-foreground-muted">Last visited {formatDate(entry.lastVisitedAt)}</p>
                  </div>
                  <Link to={`/tools/${entry.tool.slug}`}>
                    <Button variant="secondary" size="small">
                      View
                    </Button>
                  </Link>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Clear history?"
        message="This removes all recently-visited tools from your history. This can't be undone."
        confirmLabel="Clear history"
        danger
        onConfirm={handleClear}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
