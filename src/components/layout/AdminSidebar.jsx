import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils.js';

const LINKS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/tools', label: 'Tools' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/reviews', label: 'Reviews' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/premium', label: 'Premium Listings' },
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/logs', label: 'Logs' },
];

export default function AdminSidebar() {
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
