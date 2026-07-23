import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Homepage', end: true },
  { to: '/my-courses', label: 'My Courses', end: false },
];

export default function SectionToggle() {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/70 p-1 shadow-sm backdrop-blur-md">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              isActive
                ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}
