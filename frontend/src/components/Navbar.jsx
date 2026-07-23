import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between border-b border-indigo-100 bg-white/80 px-6 py-4 backdrop-blur-sm">
      <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-cyan-400 text-white shadow-sm">
          <GraduationCap className="h-5 w-5" />
        </span>
        Skillify <span aria-hidden>✨</span>
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <span className="rounded-full bg-violet-50 px-3 py-1.5 text-sm text-violet-800">
            {user.name} <span className="text-violet-500">({user.role})</span>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
