import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ToolGrid from '../components/ToolGrid.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { useFavorites } from '../hooks/useFavorites.js';
import { usePagination } from '../hooks/usePagination.js';
import * as categoriesApi from '../api/categories.api.js';

export default function CategoryDetail() {
  const { slug } = useParams();
  const { page, limit, setPage } = usePagination({ limit: 12 });
  const [category, setCategory] = useState(null);
  const [tools, setTools] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    categoriesApi
      .getCategory(slug, { page, limit })
      .then((res) => {
        setCategory(res.data.category);
        setTools(res.data.tools);
        setPagination(res.pagination);
        setNotFound(false);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug, page, limit]);

  if (notFound) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 text-center lg:px-8">
        <h1 className="text-3xl font-semibold text-foreground">Category not found</h1>
        <Link to="/categories" className="focus-glow mt-4 inline-block rounded text-foreground-secondary transition hover:text-foreground">
          ← Back to categories
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-container px-6 py-12 lg:px-8">
      <Reveal>
        <div className="mb-10">
          <Link to="/categories" className="focus-glow flex w-fit items-center gap-1.5 rounded text-sm text-foreground-muted transition hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> All categories
          </Link>
          {category && (
            <div className="mt-4 flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-white/[0.03] text-3xl" aria-hidden="true">
                {category.icon}
              </span>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">{category.name}</h1>
                <p className="mt-1 text-sm text-foreground-secondary">{category.description}</p>
              </div>
            </div>
          )}
        </div>
      </Reveal>

      <ToolGrid tools={tools} loading={loading} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </section>
  );
}
