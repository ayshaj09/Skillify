import { LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Admin Panel</h1>
      <p className="mt-1 text-slate-500">Signed in as {user?.name}.</p>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <LayoutDashboard className="mx-auto h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">
          Course management &amp; student progress views ship in the next phase.
        </p>
      </div>
    </div>
  );
}
