import { Link } from 'react-router-dom';
import Card from './ui/Card.jsx';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/categories/${category.slug}`}>
      <Card className="flex h-full flex-col gap-3 transition duration-200 hover:border-cyan-500/30 hover:bg-slate-900">
        <span className="text-3xl">{category.icon}</span>
        <h3 className="text-lg font-semibold text-white">{category.name}</h3>
        <p className="flex-1 text-sm text-slate-400">{category.description}</p>
        <span className="text-xs font-medium uppercase tracking-wide text-cyan-300">{category.toolCount} tools</span>
      </Card>
    </Link>
  );
}
