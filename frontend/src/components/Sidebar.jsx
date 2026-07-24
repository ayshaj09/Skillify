import { NavLink } from 'react-router-dom';
import { Home, BookOpen, LayoutDashboard, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/', label: 'Home', icon: Home, end: true, emoji: '🏠' },
  { to: '/my-courses', label: 'My Courses', icon: BookOpen, emoji: '📚' },
];

const teacherLinks = [
  { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true, emoji: '📊' },
  { to: '/teacher/courses/new', label: 'Add Course', icon: PlusCircle, emoji: '✨' },
];

export default function Sidebar() {
  const { user } = useAuth();
  const links = user?.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className="w-56 shrink-0 border-r-2 border-neutral-900 bg-[#fbf6ec] px-3 py-6">
      <nav className="flex flex-col gap-1.5">
        {links.map(({ to, label, icon: Icon, end, emoji }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-full px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-700 hover:bg-neutral-900/5'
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
