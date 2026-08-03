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
    <nav className="flex items-center justify-between border-b-2 border-neutral-900 bg-[#fbf6ec] px-6 py-4">
      <Link to="/welcome" className="flex items-center gap-2 text-lg font-bold text-neutral-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-neutral-900 bg-indigo-400 text-white">
          <GraduationCap className="h-5 w-5" />
        </span>
        Skillify
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <span className="rounded-full border-2 border-neutral-900 bg-amber-300 px-3 py-1.5 text-sm font-semibold text-neutral-900">
            {user.name} <span className="text-neutral-700">({user.role})</span>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-900 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
