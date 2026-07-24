import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft, GraduationCap, Presentation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DoodleArrow from '../components/DoodleArrow';

const ROLES = [
  {
    value: 'student',
    title: 'Learn as Student',
    description: 'Enroll in courses and track your progress',
    icon: GraduationCap,
    badge: 'bg-indigo-400',
  },
  {
    value: 'teacher',
    title: 'Teach as Teacher',
    description: 'Create courses and track student performance',
    icon: Presentation,
    badge: 'bg-orange-400',
  },
];

function BackToHome() {
  return (
    <Link
      to="/"
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-500 transition hover:text-neutral-900"
    >
      <ArrowLeft className="h-4 w-4" /> Back to Home
    </Link>
  );
}

function RoleSelect({ onSelect }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf6ec] px-4">
      <DoodleArrow className="pointer-events-none absolute right-8 top-16 hidden h-28 w-40 rotate-12 scale-x-[-1] text-neutral-900/70 md:block" />
      <span className="pointer-events-none absolute bottom-16 left-12 hidden h-16 w-16 -rotate-12 items-center justify-center rounded-full bg-amber-300 text-2xl md:flex">
        ✱
      </span>

      <div className="relative w-full max-w-2xl">
        <BackToHome />

        <div className="rounded-2xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-neutral-900">Choose Your Role 🎯</h1>
            <p className="mt-1 text-sm text-neutral-500">How do you want to use Skillify?</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ROLES.map(({ value, title, description, icon: Icon, badge }) => (
              <button
                key={value}
                type="button"
                onClick={() => onSelect(value)}
                className="flex flex-col items-center gap-3 rounded-2xl border-2 border-neutral-900 bg-white p-6 text-center shadow-[4px_4px_0_0_#14110F] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#14110F]"
              >
                <span className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 border-neutral-900 text-white ${badge}`}>
                  <Icon className="h-7 w-7" />
                </span>
                <span className="text-lg font-bold text-neutral-900">{title}</span>
                <span className="text-sm text-neutral-500">{description}</span>
              </button>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-neutral-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function RegisterForm({ role, onChangeRole }) {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const roleMeta = ROLES.find((r) => r.value === role);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form.name, form.email, form.password, role);
      navigate(user.role === 'teacher' ? '/teacher' : '/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf6ec] px-4">
      <DoodleArrow className="pointer-events-none absolute right-8 top-16 hidden h-28 w-40 rotate-12 scale-x-[-1] text-neutral-900/70 md:block" />
      <span className="pointer-events-none absolute bottom-16 left-12 hidden h-16 w-16 -rotate-12 items-center justify-center rounded-full bg-amber-300 text-2xl md:flex">
        ✱
      </span>

      <div className="relative w-full max-w-sm">
        <BackToHome />

        <div className="rounded-2xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
          <div className="mb-6 flex flex-col items-center gap-2">
            <div className={`rounded-xl border-2 border-neutral-900 p-3 text-white ${roleMeta.badge}`}>
              <UserPlus className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-900">Create your account 🎉</h1>
            <p className="text-sm text-neutral-500">
              Signing up as <span className="font-bold text-neutral-900">{roleMeta.title.split(' as ')[1]}</span>{' '}
              <button
                type="button"
                onClick={onChangeRole}
                className="font-bold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4"
              >
                (change)
              </button>
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-neutral-700">Name</label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="Jane Doe"
              />
            </div>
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
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="At least 6 characters"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-neutral-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Register() {
  const [role, setRole] = useState(null);

  if (!role) {
    return <RoleSelect onSelect={setRole} />;
  }

  return <RegisterForm role={role} onChangeRole={() => setRole(null)} />;
}
