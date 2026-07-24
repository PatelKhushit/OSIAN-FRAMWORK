import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import ToolGrid from '../components/ToolGrid.jsx';
import ToolFilters from '../components/ToolFilters.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Button from '../components/ui/Button.jsx';
import Sheet from '../components/ui/Sheet.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFavorites } from '../hooks/useFavorites.js';
import * as toolsApi from '../api/tools.api.js';
import * as categoriesApi from '../api/categories.api.js';

export default function ToolExplorer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [tools, setTools] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const debouncedSearch = useDebounce(searchInput, 350);
  const lastWrittenSearch = useRef(searchParams.get('search') || '');
  const { isFavorite, toggleFavorite } = useFavorites();

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      category: searchParams.get('category') || '',
      pricingType: searchParams.get('pricingType') || '',
      sourceType: searchParams.get('sourceType') || '',
      premium: searchParams.get('premium') || '',
      sort: searchParams.get('sort') || 'popularity',
    }),
    [searchParams]
  );

  const page = Number(searchParams.get('page')) || 1;
  const limit = 12;

  useEffect(() => {
    categoriesApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  // Reflect external URL changes (e.g. a navbar search suggestion click while already on this page).
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== lastWrittenSearch.current) {
      setSearchInput(urlSearch);
    }
  }, [searchParams]);

  // Push local typing into the URL once debounced.
  useEffect(() => {
    lastWrittenSearch.current = debouncedSearch;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (debouncedSearch) next.set('search', debouncedSearch);
        else next.delete('search');
        next.delete('page');
        return next;
      },
      { replace: true }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    setLoading(true);
    const params = { ...filters, page, limit };
    Object.keys(params).forEach((key) => {
      if (!params[key]) delete params[key];
    });
    toolsApi
      .listTools(params)
      .then((res) => {
        setTools(res.data);
        setPagination(res.pagination);
      })
      .catch(() => {
        setTools([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [filters, page, limit]);

  const updateFilters = (nextFilters) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      next.delete('page');
      return next;
    });
  };

  const setPage = (nextPage) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(nextPage));
      return next;
    });
  };

  return (
    <section className="mx-auto max-w-container px-6 py-12 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Tool Explorer</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Search the full BlackVault directory</h1>
        <div className="mt-6 flex gap-3">
          <div className="focus-within:border-white/25 relative flex-1 rounded-full border border-border bg-surface transition">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" aria-hidden="true" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, description, or tag…"
              className="focus-glow w-full rounded-full bg-transparent py-3 pl-11 pr-5 text-sm text-foreground outline-none placeholder:text-foreground-muted"
            />
          </div>
          <Button variant="secondary" className="shrink-0 lg:hidden" onClick={() => setMobileFiltersOpen(true)} aria-label="Open filters">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">
          <ToolFilters categories={categories} filters={filters} onChange={updateFilters} />
        </div>
        <div>
          <div className="mb-4 text-sm text-foreground-muted">
            {pagination ? `${pagination.totalItems} tool${pagination.totalItems === 1 ? '' : 's'} found` : ' '}
          </div>
          <ToolGrid tools={tools} loading={loading} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      </div>

      <Sheet open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filters" side="bottom">
        <ToolFilters
          categories={categories}
          filters={filters}
          onChange={(next) => {
            updateFilters(next);
          }}
        />
      </Sheet>
    </section>
  );
}
