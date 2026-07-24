import { NavLink } from 'react-router-dom';
import { LayoutGrid, Wrench, FolderTree, MessageSquareText, Users, Sparkles, BarChart3, ScrollText } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const LINKS = [
  { to: '/admin', label: 'Dashboard', end: true, icon: LayoutGrid },
  { to: '/admin/tools', label: 'Tools', icon: Wrench },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareText },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/premium', label: 'Premium Listings', icon: Sparkles },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/logs', label: 'Logs', icon: ScrollText },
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
