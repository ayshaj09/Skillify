import { NavLink } from 'react-router-dom';
import { Home, BookOpen, LayoutDashboard, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/', label: 'Home', icon: Home, end: true, emoji: '🏠', color: 'indigo' },
  { to: '/my-courses', label: 'My Courses', icon: BookOpen, emoji: '📚', color: 'fuchsia' },
];

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, emoji: '📊', color: 'indigo' },
  { to: '/admin/courses/new', label: 'Create Course', icon: PlusCircle, emoji: '✨', color: 'fuchsia' },
];

const activeStyles = {
  indigo: 'bg-indigo-100 text-indigo-700',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700',
  cyan: 'bg-cyan-100 text-cyan-700',
};

export default function Sidebar() {
  const { user } = useAuth();
  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <aside className="w-56 shrink-0 border-r border-indigo-100 bg-white/60 px-3 py-6">
      <nav className="flex flex-col gap-1.5">
        {links.map(({ to, label, icon: Icon, end, emoji, color }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? activeStyles[color]
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
            <span className="ml-auto" aria-hidden>
              {emoji}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
