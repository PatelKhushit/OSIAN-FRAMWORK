import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Select from '../../components/ui/Select.jsx';
import RatingStars from '../../components/ui/RatingStars.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Moderate Reviews</h1>
          <p className="mt-2 text-sm text-slate-400">Approve or reject user-submitted reviews before they go public.</p>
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

      <div className="mt-6 space-y-4">
        {reviews === null ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : reviews.length === 0 ? (
          <EmptyState icon="✅" title="Nothing to moderate" description="No reviews match this filter." />
        ) : (
          reviews.map((review) => (
            <Card key={review._id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{review.tool?.name}</p>
                  <p className="text-xs text-slate-500">
                    by {review.user?.username} • {formatDate(review.createdAt)}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANT[review.status]}>{review.status}</Badge>
              </div>
              <RatingStars value={review.rating} readOnly size="sm" />
              {review.comment && <p className="text-sm text-slate-300">{review.comment}</p>}
              <div className="flex gap-2">
                {review.status !== 'approved' && (
                  <Button size="small" onClick={() => handleApprove(review)}>
                    Approve
                  </Button>
                )}
                {review.status !== 'rejected' && (
                  <Button size="small" variant="secondary" onClick={() => handleReject(review)}>
                    Reject
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
