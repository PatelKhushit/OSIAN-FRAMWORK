import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils.js';

const LINKS = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/favorites', label: 'Favorites' },
  { to: '/dashboard/history', label: 'History' },
  { to: '/dashboard/reviews', label: 'My Reviews' },
  { to: '/dashboard/profile', label: 'Profile' },
  { to: '/dashboard/settings', label: 'Settings' },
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
              'whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium transition',
              isActive ? 'bg-cyan-500/10 text-cyan-300' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
