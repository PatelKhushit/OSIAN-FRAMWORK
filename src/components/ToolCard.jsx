import { Link } from 'react-router-dom';
import Card from './ui/Card.jsx';
import Badge from './ui/Badge.jsx';
import RatingStars from './ui/RatingStars.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import { PRICING_BADGE_STYLES } from '../lib/utils.js';

export default function ToolCard({ tool, isFavorite, onToggleFavorite }) {
  return (
    <Card className="flex h-full flex-col gap-4 transition duration-200 hover:border-cyan-500/30 hover:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to={`/tools/${tool.slug}`} className="text-lg font-semibold text-white transition hover:text-cyan-300">
            {tool.name}
          </Link>
          {tool.category?.name && <p className="mt-1 text-sm text-slate-400">{tool.category.name}</p>}
        </div>
        <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
      </div>

      <p className="line-clamp-3 flex-1 text-sm leading-6 text-slate-300">{tool.shortDescription || tool.description}</p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${PRICING_BADGE_STYLES[tool.pricingType] || 'border-slate-700 text-slate-300'}`}
          >
            {tool.pricingType}
          </span>
          {tool.isPremiumListing && (
            <Badge variant="warning" className="animate-pulse-glow">
              Premium
            </Badge>
          )}
        </div>
        {tool.reviewCount > 0 && (
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <RatingStars value={Math.round(tool.avgRating)} size="sm" readOnly />
            <span>({tool.reviewCount})</span>
          </div>
        )}
      </div>
    </Card>
  );
}
