import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ToolCard from '../components/ToolCard.jsx';
import GridBackground from '../components/motion/GridBackground.jsx';
import { useParallaxRef, ParallaxLayer } from '../components/motion/ParallaxHero.jsx';
import MagneticButton from '../components/motion/MagneticButton.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../components/motion/Stagger.jsx';
import { useFavorites } from '../hooks/useFavorites.js';
import * as categoriesApi from '../api/categories.api.js';
import * as premiumApi from '../api/premiumServices.api.js';
import * as toolsApi from '../api/tools.api.js';

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [toolCount, setToolCount] = useState(null);
  const [premiumTools, setPremiumTools] = useState(null);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { ref: heroRef, scrollYProgress } = useParallaxRef(['start start', 'end start']);

  useEffect(() => {
    categoriesApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
    toolsApi
      .listTools({ limit: 1 })
      .then((res) => setToolCount(res.pagination?.totalItems ?? null))
      .catch(() => setToolCount(null));
    premiumApi
      .listPremiumServices()
      .then((res) => setPremiumTools((res.data || []).map((p) => p.tool).filter(Boolean)))
      .catch(() => setPremiumTools([]));
  }, []);

  const stats = [
    { value: toolCount !== null ? `${toolCount}` : '…', label: 'Curated tools' },
    { value: categories.length ? `${categories.length}` : '…', label: 'OSINT categories' },
    { value: '100%', label: 'Secure JWT auth' },
    { value: 'Free', label: 'To browse & bookmark' },
  ];

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(query.trim() ? `/tools?search=${encodeURIComponent(query.trim())}` : '/tools');
  };

  return (
    <>
      <section ref={heroRef} className="relative overflow-hidden">
        <ParallaxLayer scrollYProgress={scrollYProgress} distance={120} className="absolute inset-0">
          <div className="absolute inset-0 bg-noise opacity-[0.04] mix-blend-overlay" aria-hidden="true" />
          <GridBackground />
          <div
            aria-hidden="true"
            className="absolute left-1/4 top-0 h-96 w-96 animate-float-slow rounded-full bg-white/[0.06] blur-3xl motion-reduce:animate-none"
          />
          <div
            aria-hidden="true"
            className="absolute right-1/4 top-1/3 h-80 w-80 animate-float rounded-full bg-white/[0.04] blur-3xl motion-reduce:animate-none"
          />
        </ParallaxLayer>

        <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-container flex-col justify-center gap-12 px-6 py-12 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-7">
              <Reveal>
                <span className="inline-flex rounded-full border border-border bg-white/[0.03] px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-foreground-secondary">
                  One Platform. Every OSINT Tool.
                </span>
              </Reveal>
              <Reveal>
                <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                  Discover, compare, and launch the world&apos;s OSINT resources from one hub.
                </h1>
              </Reveal>
              <Reveal>
                <p className="max-w-2xl text-lg leading-8 text-foreground-secondary">
                  BlackVault organizes geolocation intelligence, reverse image search, breach &amp; leak databases, and
                  phone intelligence tools into a single searchable directory — it doesn&apos;t perform OSINT, it helps
                  you find the right tool for the job.
                </p>
              </Reveal>
              <Reveal>
                <form onSubmit={handleSearch} className="flex max-w-xl flex-wrap gap-3">
                  <div className="relative min-w-[240px] flex-1">
                    <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" aria-hidden="true" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={toolCount !== null ? `Search ${toolCount} OSINT tools…` : 'Search OSINT tools…'}
                      className="focus-glow w-full rounded-full border border-border bg-surface py-3 pl-12 pr-5 text-sm text-foreground outline-none placeholder:text-foreground-muted"
                    />
                  </div>
                  <MagneticButton>
                    <Button type="submit">Search</Button>
                  </MagneticButton>
                </form>
              </Reveal>
              <Reveal>
                <div className="flex flex-wrap gap-4">
                  <MagneticButton>
                    <Link to="/tools">
                      <Button variant="secondary">Explore all tools</Button>
                    </Link>
                  </MagneticButton>
                  <Link to="/categories">
                    <Button variant="ghost">Browse categories</Button>
                  </Link>
                </div>
              </Reveal>
            </div>

            <Reveal>
              <Card glow={false} className="space-y-5">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Platform overview</p>
                  <h2 className="mt-3 text-2xl font-semibold text-foreground">Built for modern intelligence workflows.</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {stats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-border bg-background/60 p-5">
                      <p className="text-3xl font-semibold text-foreground">{stat.value}</p>
                      <p className="mt-2 text-sm text-foreground-muted">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {premiumTools === null || premiumTools.length > 0 ? (
        <section className="mx-auto max-w-container px-6 pb-16 lg:px-8">
          <Reveal>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-foreground">Featured &amp; Premium Tools</h2>
              <Link to="/tools?premium=true" className="focus-glow flex items-center gap-1 rounded text-sm font-semibold text-foreground-secondary transition hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
          {premiumTools === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-56" />
              ))}
            </div>
          ) : (
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {premiumTools.map((tool) => (
                <StaggerItem key={tool._id}>
                  <ToolCard tool={tool} isFavorite={isFavorite(tool._id)} onToggleFavorite={() => toggleFavorite(tool)} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </section>
      ) : null}

      <section className="mx-auto max-w-container px-6 pb-20 lg:px-8">
        <Reveal>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Browse by Category</h2>
            <Link to="/categories" className="focus-glow flex items-center gap-1 rounded text-sm font-semibold text-foreground-secondary transition hover:text-foreground">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
        {categories.length === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : (
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((category) => (
              <StaggerItem key={category._id}>
                <CategoryCard category={category} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>
    </>
  );
}
