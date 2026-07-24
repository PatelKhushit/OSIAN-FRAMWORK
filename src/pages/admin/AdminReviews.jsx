import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Select from '../../components/ui/Select.jsx';
import RatingStars from '../../components/ui/RatingStars.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
import { useToast } from '../../contexts/toast.jsx';
import { formatDate } from '../../lib/utils.js';
import * as reviewsApi from '../../api/reviews.api.js';

const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' };

export default function AdminReviews() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [reviews, setReviews] = useState(null);
  const [pagination, setPagination] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    reviewsApi
      .listAllReviews({ status: status || undefined, page, limit: 10 })
      .then((res) => {
        setReviews(res.data);
        setPagination(res.pagination);
      })
      .catch(() => setReviews([]));
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (review) => {
    try {
      await reviewsApi.approveReview(review._id);
      toast.success('Review approved');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to approve review');
    }
  };

  const handleReject = async (review) => {
    try {
      await reviewsApi.rejectReview(review._id);
      toast.success('Review rejected');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to reject review');
    }
  };

  return (
    <div>
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Moderate Reviews</h1>
            <p className="mt-2 text-sm text-foreground-secondary">Approve or reject user-submitted reviews before they go public.</p>
          </div>
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="max-w-xs"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All statuses</option>
          </Select>
        </div>
      </Reveal>

      <div className="mt-6 space-y-4">
        {reviews === null ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : reviews.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="Nothing to moderate" description="No reviews match this filter." />
        ) : (
          <Stagger mode="mount" itemKey={reviews.map((r) => r._id).join(',')} className="space-y-4">
            {reviews.map((review) => (
              <StaggerItem key={review._id}>
                <Card glow={false} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{review.tool?.name}</p>
                      <p className="text-xs text-foreground-muted">
                        by {review.user?.username} • {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[review.status]}>{review.status}</Badge>
                  </div>
                  <RatingStars value={review.rating} readOnly size="sm" />
                  {review.comment && <p className="text-sm text-foreground-secondary">{review.comment}</p>}
                  <div className="flex gap-2">
                    {review.status !== 'approved' && (
                      <Button size="small" onClick={() => handleApprove(review)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve
                      </Button>
                    )}
                    {review.status !== 'rejected' && (
                      <Button size="small" variant="secondary" onClick={() => handleReject(review)}>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject
                      </Button>
                    )}
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
