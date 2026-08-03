import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft, GraduationCap, Presentation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../utils/courseVisuals';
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
      to="/welcome"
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

function RegisterForm({ role, onChangeRole, onRegistered }) {
  const { register } = useAuth();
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
      onRegistered(user);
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

const FOCUS_AREA_OPTIONS = CATEGORIES.filter((c) => c.value !== 'General').map((c) => ({
  value: c.value,
  label: `${c.emoji} ${c.value}`,
}));

const STUDENT_FIELDS = [
  {
    key: 'focusArea',
    question: 'What do you want to focus on?',
    options: FOCUS_AREA_OPTIONS,
  },
  {
    key: 'goalLessonsPerWeek',
    question: 'How many lessons per week is your goal?',
    options: [3, 5, 7, 10].map((n) => ({ value: String(n), label: `${n} / week` })),
  },
  {
    key: 'skillLevel',
    question: "What's your current skill level?",
    options: ['Beginner', 'Intermediate', 'Advanced'].map((v) => ({ value: v, label: v })),
  },
  {
    key: 'learningStyle',
    question: 'How do you like to learn?',
    options: ['Video lessons', 'Reading & docs', 'Hands-on projects'].map((v) => ({ value: v, label: v })),
  },
];

const TEACHER_FIELDS = [
  {
    key: 'targetAgeRange',
    question: 'Who are your students?',
    options: ['Kids (5-12)', 'Teens (13-17)', 'Adults (18+)', 'All ages'].map((v) => ({ value: v, label: v })),
  },
  {
    key: 'subjectExpertise',
    question: 'What do you mainly teach?',
    options: FOCUS_AREA_OPTIONS,
  },
  {
    key: 'teachingStyle',
    question: "What's your teaching style?",
    options: ['Lecture-based', 'Project-based', 'Quiz-heavy', 'Mixed'].map((v) => ({ value: v, label: v })),
  },
  {
    key: 'experienceLevel',
    question: 'How much teaching experience do you have?',
    options: ['New teacher', '1-3 years', '3+ years'].map((v) => ({ value: v, label: v })),
  },
];

function OnboardingForm({ user }) {
  const { completeOnboarding } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fields = user.role === 'teacher' ? TEACHER_FIELDS : STUDENT_FIELDS;

  const finish = async (payload) => {
    setError('');
    setSubmitting(true);
    try {
      await completeOnboarding(payload);
      navigate(user.role === 'teacher' ? '/teacher' : '/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  const toggleAnswer = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));
  };

  const handleFinish = (e) => {
    e.preventDefault();
    const payload = { ...answers };
    if (payload.goalLessonsPerWeek !== undefined) {
      payload.goalLessonsPerWeek = Number(payload.goalLessonsPerWeek);
    }
    finish(payload);
  };

  const handleSkip = () => finish({});

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf6ec] px-4 py-10">
      <DoodleArrow className="pointer-events-none absolute right-8 top-16 hidden h-28 w-40 rotate-12 scale-x-[-1] text-neutral-900/70 md:block" />
      <span className="pointer-events-none absolute bottom-16 left-12 hidden h-16 w-16 -rotate-12 items-center justify-center rounded-full bg-amber-300 text-2xl md:flex">
        ✱
      </span>

      <div className="relative w-full max-w-lg">
        <div className="rounded-2xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-neutral-900">Just a few quick questions ✍️</h1>
            <p className="mt-1 text-sm text-neutral-500">
              This helps us tailor {user.role === 'teacher' ? 'suggestions for your content' : 'course suggestions'} to
              you. You can skip this if you'd rather decide later.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
              {error}
            </div>
          )}

          <form onSubmit={handleFinish} className="space-y-5">
            {fields.map(({ key, question, options }) => (
              <div key={key}>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">{question}</label>
                <div className="flex flex-wrap gap-2">
                  {options.map(({ value, label }) => {
                    const selected = answers[key] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => toggleAnswer(key, value)}
                        className={`rounded-full border-2 border-neutral-900 px-3.5 py-1.5 text-sm font-bold transition ${
                          selected ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleSkip}
                disabled={submitting}
                className="text-sm font-bold text-neutral-500 underline decoration-neutral-300 decoration-2 underline-offset-4 transition hover:text-neutral-800 disabled:opacity-60"
              >
                Skip for now
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Finish'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Register() {
  const [role, setRole] = useState(null);
  const [registeredUser, setRegisteredUser] = useState(null);

  if (!role) {
    return <RoleSelect onSelect={setRole} />;
  }

  if (!registeredUser) {
    return <RegisterForm role={role} onChangeRole={() => setRole(null)} onRegistered={setRegisteredUser} />;
  }

  return <OnboardingForm user={registeredUser} />;
}
