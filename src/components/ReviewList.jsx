import { MessageSquare } from 'lucide-react';
import RatingStars from './ui/RatingStars.jsx';
import EmptyState from './ui/EmptyState.jsx';
import { formatDate } from '../lib/utils.js';

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return <EmptyState icon={MessageSquare} title="No reviews yet" description="Be the first to share your experience with this tool." />;
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review._id} className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-foreground">{review.user?.username || 'Anonymous'}</p>
              <p className="text-xs text-foreground-muted">{formatDate(review.createdAt)}</p>
            </div>
            <RatingStars value={review.rating} readOnly size="sm" />
          </div>
          {review.comment && <p className="mt-3 text-sm leading-6 text-foreground-secondary">{review.comment}</p>}
        </div>
      ))}
    </div>
  );
}
