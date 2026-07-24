import { Search } from 'lucide-react';
import ToolCard from './ToolCard.jsx';
import Skeleton from './ui/Skeleton.jsx';
import EmptyState from './ui/EmptyState.jsx';
import Stagger, { StaggerItem } from './motion/Stagger.jsx';

export default function ToolGrid({ tools, loading, isFavorite, onToggleFavorite, emptyMessage = 'Try adjusting your search or filters.' }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-56" />
        ))}
      </div>
    );
  }

  if (!tools || tools.length === 0) {
    return <EmptyState icon={Search} title="No tools found" description={emptyMessage} />;
  }

  // Result set re-renders in place on every filter/page change while already
  // in view, so the entrance replays per batch (keyed on the id set) rather
  // than a one-time whileInView reveal.
  return (
    <Stagger mode="mount" itemKey={tools.map((t) => t._id).join(',')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <StaggerItem key={tool._id}>
          <ToolCard tool={tool} isFavorite={isFavorite?.(tool._id)} onToggleFavorite={() => onToggleFavorite?.(tool)} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
