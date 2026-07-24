import { Link } from 'react-router-dom';
import Card from './ui/Card.jsx';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/categories/${category.slug}`} className="focus-glow block rounded-2xl">
      <Card as="article" className="flex h-full flex-col gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white/[0.03] text-xl" aria-hidden="true">
          {category.icon}
        </span>
        <h3 className="text-lg font-semibold text-foreground">{category.name}</h3>
        <p className="flex-1 text-sm text-foreground-secondary">{category.description}</p>
        <span className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">{category.toolCount} tools</span>
      </Card>
    </Link>
  );
}
