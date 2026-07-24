import { Link } from 'react-router-dom';
import Card from './ui/Card.jsx';
import Badge from './ui/Badge.jsx';
import RatingStars from './ui/RatingStars.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import { PRICING_BADGE_STYLES, cn } from '../lib/utils.js';

export default function ToolCard({ tool, isFavorite, onToggleFavorite }) {
  return (
    <Card as="article" className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to={`/tools/${tool.slug}`} className="focus-glow rounded text-lg font-semibold text-foreground transition hover:text-foreground/80">
            {tool.name}
          </Link>
          {tool.category?.name && <p className="mt-1 text-sm text-foreground-muted">{tool.category.name}</p>}
        </div>
        <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
      </div>

      <p className="line-clamp-3 flex-1 text-sm leading-6 text-foreground-secondary">{tool.shortDescription || tool.description}</p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold',
              PRICING_BADGE_STYLES[tool.pricingType] || 'border-border text-foreground-secondary'
            )}
          >
            {tool.pricingType}
          </span>
          {tool.isPremiumListing && (
            <Badge variant="cyan" className="animate-pulse-glow motion-reduce:animate-none">
              Premium
            </Badge>
          )}
        </div>
        {tool.reviewCount > 0 && (
          <div className="flex items-center gap-1 text-xs text-foreground-muted">
            <RatingStars value={Math.round(tool.avgRating)} size="sm" readOnly />
            <span>({tool.reviewCount})</span>
          </div>
        )}
      </div>
    </Card>
  );
}
