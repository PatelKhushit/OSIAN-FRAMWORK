import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import RatingStars from '../components/ui/RatingStars.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import ReviewList from '../components/ReviewList.jsx';
import ReviewForm from '../components/ReviewForm.jsx';
import FavoriteButton from '../components/FavoriteButton.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { useAuth } from '../contexts/auth.jsx';
import { useToast } from '../contexts/toast.jsx';
import { useFavorites } from '../hooks/useFavorites.js';
import { PRICING_BADGE_STYLES, cn } from '../lib/utils.js';
import * as toolsApi from '../api/tools.api.js';

export default function ToolDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [tool, setTool] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    toolsApi
      .getTool(slug)
      .then((res) => {
        setTool(res.data);
        setNotFound(false);
        return toolsApi.listToolReviews(res.data._id, { limit: 20 });
      })
      .then((res) => setReviews(res?.data || []))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const handleVisit = async () => {
    try {
      const res = await toolsApi.visitTool(tool._id);
      window.open(res.data.link, '_blank', 'noopener,noreferrer');
    } catch {
      window.open(tool.link, '_blank', 'noopener,noreferrer');
    }
  };

  const handleReviewSubmit = async ({ rating, comment }) => {
    setSubmittingReview(true);
    try {
      await toolsApi.submitToolReview(tool._id, { rating, comment });
      toast.success('Review submitted for moderation.');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
        <Skeleton className="h-64" />
      </section>
    );
  }

  if (notFound || !tool) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 text-center lg:px-8">
        <h1 className="text-3xl font-semibold text-foreground">Tool not found</h1>
        <Link to="/tools" className="focus-glow mt-4 inline-block rounded text-foreground-secondary transition hover:text-foreground">
          ← Back to explorer
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
      <Link to="/tools" className="focus-glow flex w-fit items-center gap-1.5 rounded text-sm text-foreground-muted transition hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to explorer
      </Link>

      <Reveal>
        <Card glow={false} className="mt-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              {tool.category && (
                <Link
                  to={`/categories/${tool.category.slug}`}
                  className="focus-glow rounded text-sm font-semibold uppercase tracking-wide text-foreground-muted transition hover:text-foreground"
                >
                  {tool.category.name}
                </Link>
              )}
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{tool.name}</h1>
              <div className="mt-3 flex items-center gap-3">
                <RatingStars value={Math.round(tool.avgRating)} readOnly />
                <span className="text-sm text-foreground-muted">
                  {tool.reviewCount} review{tool.reviewCount === 1 ? '' : 's'}
                </span>
              </div>
            </div>
            <FavoriteButton isFavorite={isFavorite(tool._id)} onToggle={() => toggleFavorite(tool)} />
          </div>

          <p className="text-base leading-7 text-foreground-secondary">{tool.description}</p>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold',
                PRICING_BADGE_STYLES[tool.pricingType] || 'border-border text-foreground-secondary'
              )}
            >
              {tool.pricingType}
            </span>
            <Badge>{tool.sourceType}</Badge>
            {tool.isPremiumListing && (
              <Badge variant="cyan" className="animate-pulse-glow motion-reduce:animate-none">
                Premium
              </Badge>
            )}
            {tool.tags?.map((tag) => (
              <Badge key={tag} variant="default">
                #{tag}
              </Badge>
            ))}
          </div>

          <Button onClick={handleVisit}>
            Visit {tool.name}
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Card>
      </Reveal>

      <Reveal>
        <div className="mt-10 space-y-6">
          <h2 className="text-xl font-semibold text-foreground">Reviews</h2>
          {user ? (
            <ReviewForm onSubmit={handleReviewSubmit} submitting={submittingReview} />
          ) : (
            <p className="rounded-2xl border border-border bg-surface p-5 text-sm text-foreground-muted">
              <Link to="/login" className="focus-glow rounded font-semibold text-foreground transition hover:text-foreground/80">
                Sign in
              </Link>{' '}
              to leave a review.
            </p>
          )}
          <ReviewList reviews={reviews} />
        </div>
      </Reveal>
    </section>
  );
}
