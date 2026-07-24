import { useEffect, useState } from 'react';
import CategoryCard from '../components/CategoryCard.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../components/motion/Stagger.jsx';
import * as categoriesApi from '../api/categories.api.js';

export default function Categories() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    categoriesApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  return (
    <section className="mx-auto max-w-container px-6 py-12 lg:px-8">
      <Reveal>
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Directory</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Every OSINT Category</h1>
          <p className="mt-3 max-w-2xl text-sm text-foreground-secondary">Browse the full BlackVault directory organized by investigative discipline.</p>
        </div>
      </Reveal>
      {categories === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <StaggerItem key={category._id}>
              <CategoryCard category={category} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}
