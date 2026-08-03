import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DoodleArrow from '../components/DoodleArrow';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'teacher' ? '/teacher' : '/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf6ec] px-4">
      <DoodleArrow className="pointer-events-none absolute left-8 top-16 hidden h-28 w-40 -rotate-12 text-neutral-900/70 md:block" />
      <span className="pointer-events-none absolute bottom-16 right-12 hidden h-16 w-16 rotate-12 items-center justify-center rounded-full bg-pink-300 text-2xl md:flex">
        ✦
      </span>

      <div className="relative w-full max-w-sm rounded-2xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
        <Link
          to="/welcome"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-500 transition hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="rounded-xl border-2 border-neutral-900 bg-indigo-400 p-3 text-white">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900">Welcome back 👋</h1>
          <p className="text-sm text-neutral-500">Log in to continue learning</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-neutral-700">Email</label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-neutral-700">Password</label>
            <input
              type="password"
              name="password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-neutral-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
