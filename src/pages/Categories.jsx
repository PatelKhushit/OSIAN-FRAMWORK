import { useEffect, useState } from 'react';
import CategoryCard from '../components/CategoryCard.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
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
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="mb-10">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Directory</p>
        <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Every OSINT Category</h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-400">Browse the full BlackVault directory organized by investigative discipline.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories === null
          ? Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="h-40" />)
          : categories.map((category) => <CategoryCard key={category._id} category={category} />)}
      </div>
    </section>
  );
}
