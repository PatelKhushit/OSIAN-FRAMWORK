import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Menu, LayoutDashboard, ShieldCheck, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../../contexts/auth.jsx';
import Button from '../ui/Button.jsx';
import Sheet from '../ui/Sheet.jsx';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '../ui/DropdownMenu.jsx';
import { cn } from '../../lib/utils.js';

// cmdk is a meaningful chunk of bundle weight for a feature only used
// on-demand (Cmd+K or the search-button click) — load it lazily rather
// than shipping it in every page's initial bundle via Navbar.
const CommandPalette = lazy(() => import('../ui/CommandPalette.jsx'));

const navLinkClass = ({ isActive }) => cn('text-sm font-semibold transition', isActive ? 'text-foreground' : 'text-foreground-secondary hover:text-foreground');

export default function Navbar() {
  const { user, loading, logout, isAdmin } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteLoaded(true);
        setPaletteOpen((open) => !open);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openPalette = () => {
    setPaletteLoaded(true);
    setPaletteOpen(true);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-container items-center gap-4 px-6 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
          <span className="h-2 w-2 rounded-full bg-foreground" aria-hidden="true" />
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

        <button
          type="button"
          onClick={openPalette}
          aria-label="Search tools and categories"
          className="focus-glow ml-2 flex flex-1 items-center gap-2 rounded-full border border-border bg-white/[0.03] px-4 py-2 text-sm text-foreground-muted transition hover:border-white/20 md:ml-6 md:max-w-xs"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden truncate sm:block">Search tools, categories…</span>
          <kbd aria-hidden="true" className="ml-auto hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] sm:block">
            ⌘K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-3">
          {loading ? (
            <span className="text-sm text-foreground-muted">…</span>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Account menu for ${user.username}`}
                  className="focus-glow flex items-center gap-2 rounded-full border border-border bg-white/[0.03] px-3 py-2 text-sm text-foreground-secondary transition hover:border-white/20 hover:text-foreground"
                >
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{user.username}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => logout()} className="text-red-300 data-[highlighted]:text-red-200">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-4 sm:flex">
              <Link to="/login" className={navLinkClass({ isActive: false })}>
                Login
              </Link>
              <Link to="/register">
                <Button size="small">Get started</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileNavOpen}
            className="focus-glow rounded-full border border-border p-2 text-foreground-secondary transition hover:text-foreground md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {paletteLoaded && (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      )}

      <Sheet open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} title="Menu" side="right">
        <nav className="flex flex-col gap-1">
          <NavLink to="/tools" onClick={() => setMobileNavOpen(false)} className={({ isActive }) => cn('rounded-xl px-3 py-2.5 text-sm font-medium', isActive ? 'bg-white/[0.06] text-foreground' : 'text-foreground-secondary')}>
            Explore Tools
          </NavLink>
          <NavLink to="/categories" onClick={() => setMobileNavOpen(false)} className={({ isActive }) => cn('rounded-xl px-3 py-2.5 text-sm font-medium', isActive ? 'bg-white/[0.06] text-foreground' : 'text-foreground-secondary')}>
            Categories
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" onClick={() => setMobileNavOpen(false)} className={({ isActive }) => cn('rounded-xl px-3 py-2.5 text-sm font-medium', isActive ? 'bg-white/[0.06] text-foreground' : 'text-foreground-secondary')}>
                Dashboard
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={() => setMobileNavOpen(false)} className={({ isActive }) => cn('rounded-xl px-3 py-2.5 text-sm font-medium', isActive ? 'bg-white/[0.06] text-foreground' : 'text-foreground-secondary')}>
                  Admin Panel
                </NavLink>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  logout();
                }}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-300"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setMobileNavOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground-secondary">
                Login
              </NavLink>
              <NavLink to="/register" onClick={() => setMobileNavOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground-secondary">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </Sheet>
    </header>
  );
}
