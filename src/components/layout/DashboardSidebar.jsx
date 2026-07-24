import { NavLink } from 'react-router-dom';
import { LayoutGrid, Heart, Clock, Star, User, Settings } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const LINKS = [
  { to: '/dashboard', label: 'Overview', end: true, icon: LayoutGrid },
  { to: '/dashboard/favorites', label: 'Favorites', icon: Heart },
  { to: '/dashboard/history', label: 'History', icon: Clock },
  { to: '/dashboard/reviews', label: 'My Reviews', icon: Star },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardSidebar() {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-2 lg:w-56 lg:flex-col lg:overflow-visible lg:pb-0">
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            cn(
              'focus-glow flex items-center gap-2.5 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium transition',
              isActive ? 'bg-white/[0.06] text-foreground' : 'text-foreground-secondary hover:bg-white/[0.03] hover:text-foreground'
            )
          }
        >
          <link.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
