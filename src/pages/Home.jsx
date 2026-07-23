import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ToolCard from '../components/ToolCard.jsx';
import { useFavorites } from '../hooks/useFavorites.js';
import * as categoriesApi from '../api/categories.api.js';
import * as premiumApi from '../api/premiumServices.api.js';

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [premiumTools, setPremiumTools] = useState(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    categoriesApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
    premiumApi
      .listPremiumServices()
      .then((res) => setPremiumTools((res.data || []).map((p) => p.tool).filter(Boolean)))
      .catch(() => setPremiumTools([]));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(query.trim() ? `/tools?search=${encodeURIComponent(query.trim())}` : '/tools');
  };

  return (
    <>
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl flex-col justify-center gap-12 px-6 py-12 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-semibold tracking-[0.3em] text-cyan-300">
              One Platform. Every OSINT Tool.
            </span>
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Discover, compare, and launch the world&apos;s OSINT resources from one hub.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              BlackVault organizes search engines, SOCMINT, threat intel platforms, breach databases, and dozens more
              categories into a single searchable directory. It doesn&apos;t perform OSINT — it helps you find the right
              tool for the job.
            </p>
            <form onSubmit={handleSearch} className="flex max-w-xl flex-wrap gap-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 90+ OSINT tools…"
                className="min-w-[240px] flex-1 rounded-full border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm text-white outline-none focus:border-cyan-500"
              />
              <Button type="submit">Search</Button>
            </form>
            <div className="flex flex-wrap gap-4">
              <Link to="/tools">
                <Button variant="secondary">Explore all tools</Button>
              </Link>
              <Link to="/categories">
                <Button variant="ghost">Browse categories</Button>
              </Link>
            </div>
          </div>

          <Card className="space-y-5">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Platform overview</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Built for modern intelligence workflows.</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-3xl font-bold text-white">90+</p>
                <p className="mt-2 text-sm text-slate-400">Curated tools</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-3xl font-bold text-white">16</p>
                <p className="mt-2 text-sm text-slate-400">OSINT categories</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-3xl font-bold text-white">100%</p>
                <p className="mt-2 text-sm text-slate-400">Secure JWT auth</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-3xl font-bold text-white">Free</p>
                <p className="mt-2 text-sm text-slate-400">To browse &amp; bookmark</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {premiumTools === null || premiumTools.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-white">Featured &amp; Premium Tools</h2>
            <Link to="/tools?premium=true" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">
              View all →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {premiumTools === null
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56" />)
              : premiumTools.map((tool) => (
                  <ToolCard key={tool._id} tool={tool} isFavorite={isFavorite(tool._id)} onToggleFavorite={() => toggleFavorite(tool)} />
                ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Browse by Category</h2>
          <Link to="/categories" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.length === 0
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-40" />)
            : categories.slice(0, 8).map((category) => <CategoryCard key={category._id} category={category} />)}
        </div>
      </section>
    </>
  );
}
