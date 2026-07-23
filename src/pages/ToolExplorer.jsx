import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ToolGrid from '../components/ToolGrid.jsx';
import ToolFilters from '../components/ToolFilters.jsx';
import Pagination from '../components/ui/Pagination.jsx';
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
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="mb-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Tool Explorer</p>
        <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Search the full BlackVault directory</h1>
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, description, or tag…"
          className="mt-6 w-full max-w-xl rounded-full border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm text-white outline-none focus:border-cyan-500"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <ToolFilters categories={categories} filters={filters} onChange={updateFilters} />
        <div>
          <div className="mb-4 text-sm text-slate-400">
            {pagination ? `${pagination.totalItems} tool${pagination.totalItems === 1 ? '' : 's'} found` : ' '}
          </div>
          <ToolGrid tools={tools} loading={loading} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      </div>
    </section>
  );
}
