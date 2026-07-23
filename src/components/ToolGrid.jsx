import ToolCard from './ToolCard.jsx';
import Skeleton from './ui/Skeleton.jsx';
import EmptyState from './ui/EmptyState.jsx';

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
    return <EmptyState icon="🔍" title="No tools found" description={emptyMessage} />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <ToolCard key={tool._id} tool={tool} isFavorite={isFavorite?.(tool._id)} onToggleFavorite={() => onToggleFavorite?.(tool)} />
      ))}
    </div>
  );
}
