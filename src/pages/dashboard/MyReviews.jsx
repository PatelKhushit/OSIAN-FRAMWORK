import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import RatingStars from '../../components/ui/RatingStars.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
import { useToast } from '../../contexts/toast.jsx';
import { formatDate } from '../../lib/utils.js';
import * as reviewsApi from '../../api/reviews.api.js';

const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' };

export default function MyReviews() {
  const [reviews, setReviews] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    reviewsApi
      .listMyReviews({ limit: 60 })
      .then((res) => setReviews(res.data || []))
      .catch(() => setReviews([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    const review = pendingDelete;
    setPendingDelete(null);
    try {
      await reviewsApi.deleteReview(review._id);
      toast.success('Review deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete review');
    }
  };

  return (
    <div>
      <Reveal>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">My Reviews</h1>
          <p className="mt-2 text-sm text-foreground-secondary">Reviews you&apos;ve submitted, including ones still pending moderation.</p>
        </div>
      </Reveal>

      <div className="mt-6 space-y-4">
        {reviews === null ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : reviews.length === 0 ? (
          <EmptyState icon={PenLine} title="No reviews yet" description="Visit a tool's page to leave your first review." />
        ) : (
          <Stagger mode="mount" itemKey={reviews.map((r) => r._id).join(',')} className="space-y-4">
            {reviews.map((review) => (
              <StaggerItem key={review._id}>
                <Card glow={false} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link to={`/tools/${review.tool?.slug}`} className="focus-glow rounded font-semibold text-foreground transition hover:text-foreground/80">
                      {review.tool?.name || 'Unknown tool'}
                    </Link>
                    <Badge variant={STATUS_VARIANT[review.status]}>{review.status}</Badge>
                  </div>
                  <RatingStars value={review.rating} readOnly size="sm" />
                  {review.comment && <p className="text-sm text-foreground-secondary">{review.comment}</p>}
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-foreground-muted">Submitted {formatDate(review.createdAt)}</p>
                    <Button variant="ghost" size="small" onClick={() => setPendingDelete(review)}>
                      Delete
                    </Button>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete review?"
        message="This will permanently remove your review."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
