import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/auth.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import * as searchApi from '../../api/search.api.js';
import Button from '../ui/Button.jsx';
import { cn } from '../../lib/utils.js';

const navLinkClass = ({ isActive }) => cn('text-sm font-medium transition', isActive ? 'text-cyan-300' : 'text-slate-300 hover:text-white');

export default function Navbar() {
  const { user, loading, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSuggestions(null);
      return undefined;
    }
    let cancelled = false;
    searchApi
      .globalSearch(debouncedQuery)
      .then((res) => {
        if (!cancelled) setSuggestions(res.data);
      })
      .catch(() => {
        if (!cancelled) setSuggestions(null);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setSuggestions(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSuggestions(null);
    navigate(query.trim() ? `/tools?search=${encodeURIComponent(query.trim())}` : '/tools');
  };

  const hasSuggestions = suggestions && (suggestions.tools?.length > 0 || suggestions.categories?.length > 0);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-900/50 bg-slate-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-4 lg:px-8">
        <Link to="/" className="text-lg font-semibold tracking-wide text-cyan-300">
          BlackVault
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/tools" className={navLinkClass}>
            Explore Tools
          </NavLink>
          <NavLink to="/categories" className={navLinkClass}>
            Categories
          </NavLink>
        </nav>

        <div className="relative order-last w-full flex-1 md:order-none md:w-auto" ref={containerRef}>
          <form onSubmit={handleSubmit}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Search OSINT tools…"
              className="w-full rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-500 md:w-72"
            />
          </form>
          {hasSuggestions && (
            <div className="absolute z-40 mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 p-2 shadow-xl shadow-slate-950/50">
              {suggestions.tools.map((tool) => (
                <Link
                  key={tool._id}
                  to={`/tools/${tool.slug}`}
                  onClick={() => setSuggestions(null)}
                  className="block rounded-xl px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
                >
                  <span className="font-medium text-white">{tool.name}</span>
                  {tool.category?.name && <span className="ml-2 text-xs text-slate-500">{tool.category.name}</span>}
                </Link>
              ))}
              {suggestions.categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/categories/${category.slug}`}
                  onClick={() => setSuggestions(null)}
                  className="block rounded-xl px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800"
                >
                  {category.icon} {category.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          {loading ? (
            <span className="text-sm text-slate-500">…</span>
          ) : user ? (
            <div className="relative" onMouseLeave={() => setMenuOpen(false)}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 transition hover:border-cyan-500/50"
              >
                {user.username}
              </button>
              {menuOpen && (
                <div className="absolute right-0 z-40 mt-2 w-48 rounded-2xl border border-slate-800 bg-slate-900 p-2 shadow-xl shadow-slate-950/50">
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-left text-sm text-rose-300 hover:bg-slate-800"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className={navLinkClass({ isActive: false })}>
                Login
              </Link>
              <Link to="/register">
                <Button size="small">Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
