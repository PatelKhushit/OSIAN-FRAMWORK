import RatingStars from './ui/RatingStars.jsx';
import EmptyState from './ui/EmptyState.jsx';
import { formatDate } from '../lib/utils.js';

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return <EmptyState icon="💬" title="No reviews yet" description="Be the first to share your experience with this tool." />;
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review._id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-white">{review.user?.username || 'Anonymous'}</p>
              <p className="text-xs text-slate-500">{formatDate(review.createdAt)}</p>
            </div>
            <RatingStars value={review.rating} readOnly size="sm" />
          </div>
          {review.comment && <p className="mt-3 text-sm leading-6 text-slate-300">{review.comment}</p>}
        </div>
      ))}
    </div>
  );
}
