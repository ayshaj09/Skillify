import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  Users,
  BookOpen,
  Clock,
  PlayCircle,
  Layers,
} from 'lucide-react';
import { getPublicCourses } from '../api/courses';
import { CATEGORIES, getCategoryMeta } from '../utils/courseVisuals';
import { useAuth } from '../context/AuthContext';
import DoodleArrow from '../components/DoodleArrow';

function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function CourseCard({ course }) {
  const { emoji, icon: Icon, colors } = getCategoryMeta(course.category);
  return (
    <Link
      to="/register"
      className="flex flex-col overflow-hidden rounded-2xl border-2 border-neutral-900 bg-white shadow-[4px_4px_0_0_#14110F] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#14110F]"
    >
      {course.thumbnailUrl ? (
        <img src={course.thumbnailUrl} alt="" className="h-28 w-full border-b-2 border-neutral-900 object-cover" />
      ) : (
        <div className={`flex h-28 items-center justify-center border-b-2 border-neutral-900 ${colors.banner}`}>
          <Icon className="h-9 w-9 text-white" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-bold ${colors.badge}`}>
          {emoji} {course.category}
        </span>
        <h3 className="mt-2 line-clamp-1 text-sm font-bold text-neutral-900">{course.title}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs text-neutral-500">{course.description}</p>
        <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-neutral-500">
          <span className="flex items-center gap-1">
            <PlayCircle className="h-3 w-3" /> {course.lessonCount} lessons
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {course.totalDuration}m
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicCourses()
      .then((data) => {
        setCourses(data.courses);
        setTotalStudents(data.totalStudents);
      })
      .finally(() => setLoading(false));
  }, []);

  const popularCourses = useMemo(
    () => [...courses].sort((a, b) => b.enrollmentCount - a.enrollmentCount).slice(0, 4),
    [courses]
  );

  const latestCourses = useMemo(
    () =>
      [...courses]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 8),
    [courses]
  );

  const instructors = useMemo(() => {
    const map = new Map();
    courses.forEach((c) => {
      if (!c.instructor) return;
      const id = c.instructor._id;
      if (!map.has(id)) map.set(id, { name: c.instructor.name, count: 0 });
      map.get(id).count += 1;
    });
    return Array.from(map.values());
  }, [courses]);

  const totalLessons = useMemo(() => courses.reduce((sum, c) => sum + c.lessonCount, 0), [courses]);

  return (
    <div className="min-h-screen bg-[#fbf6ec]">
      {/* Header */}
      <header className="flex items-center justify-between border-b-2 border-neutral-900 bg-[#fbf6ec] px-6 py-4 md:px-10">
        <div className="flex items-center gap-2 text-lg font-bold text-neutral-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          Skillify
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to={user.role === 'teacher' ? '/teacher' : '/home'}
              className="rounded-full border-2 border-neutral-900 bg-amber-300 px-4 py-2 text-sm font-bold text-neutral-900 transition hover:bg-amber-400"
            >
              {user.name} <span className="text-neutral-700">({user.role})</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border-2 border-neutral-900 px-4 py-2 text-sm font-bold text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl overflow-hidden px-6 py-16 md:px-10">
        <DoodleArrow className="animate-pop-in pointer-events-none absolute -left-6 top-4 hidden h-24 w-36 text-neutral-900/15 lg:block" />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold leading-tight text-neutral-900 md:text-5xl">
              Learn New Skills, <span className="text-indigo-500">Without Limits</span> ✨
            </h1>
            <p className="mt-4 max-w-md text-neutral-600">
              Skillify is your all-in-one place to learn from real courses, track your progress, and
              build skills that actually stick — at your own pace.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#courses"
                className="text-sm font-bold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4"
              >
                Browse Courses
              </a>
            </div>
          </div>

          <div className="relative h-72">
            <div
              style={{ '--tilt': '-6deg', '--delay': '0ms' }}
              className="animate-pop-float absolute left-2 top-0 w-40 rounded-2xl border-2 border-neutral-900 bg-indigo-400 px-4 py-3 text-center text-sm font-bold text-white shadow-[4px_4px_0_0_#14110F]"
            >
              🚀 Web Dev
            </div>
            <div
              style={{ '--tilt': '6deg', '--delay': '90ms' }}
              className="animate-pop-float absolute right-4 top-6 w-40 rounded-2xl border-2 border-neutral-900 bg-pink-300 px-4 py-3 text-center text-sm font-bold text-neutral-900 shadow-[4px_4px_0_0_#14110F]"
            >
              🎨 Design
            </div>
            <div
              style={{ '--tilt': '3deg', '--delay': '180ms' }}
              className="animate-pop-float absolute left-10 top-32 w-44 rounded-2xl border-2 border-neutral-900 bg-slate-900 px-4 py-3 text-center text-sm font-bold text-white shadow-[4px_4px_0_0_#14110F]"
            >
              🤖 AI &amp; ML
            </div>
            <div
              style={{ '--tilt': '-3deg', '--delay': '270ms' }}
              className="animate-pop-float absolute right-2 top-40 w-40 rounded-2xl border-2 border-neutral-900 bg-amber-300 px-4 py-3 text-center text-sm font-bold text-neutral-900 shadow-[4px_4px_0_0_#14110F]"
            >
              💼 Business
            </div>
            <div
              style={{ '--tilt': '12deg', '--delay': '360ms', '--tx': '-50%' }}
              className="animate-pop-in absolute bottom-0 left-1/2 flex h-20 w-20 items-center justify-center rounded-full border-2 border-neutral-900 bg-orange-400 text-3xl shadow-[4px_4px_0_0_#14110F]"
            >
              ✨
            </div>
          </div>
        </div>
      </section>

      {/* Category strip */}
      <section className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <h2 className="text-2xl font-bold text-neutral-900">Explore Course Categories</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {CATEGORIES.map(({ value, emoji, icon: Icon }, index) => {
            const { colors } = getCategoryMeta(value);
            return (
              <div
                key={value}
                style={{ '--delay': `${index * 120}ms` }}
                className="animate-float flex flex-col items-center gap-2 rounded-2xl border-2 border-neutral-900 bg-white p-4 shadow-lg shadow-neutral-900/10 transition-shadow hover:shadow-xl hover:shadow-neutral-900/15"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.iconBadge}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-center text-sm font-bold text-neutral-900">
                  {emoji} {value}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Most Popular Courses */}
      <section id="courses" className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-neutral-900">Most Popular Courses</h2>
          <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-bold text-pink-900">🔥 Trending</span>
        </div>
        {loading ? (
          <p className="mt-6 text-sm text-neutral-500">Loading courses...</p>
        ) : popularCourses.length === 0 ? (
          <p className="mt-6 text-sm text-neutral-500">No courses published yet — check back soon!</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularCourses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Stats band */}
      <section className="border-y-2 border-neutral-900 bg-neutral-900 py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 text-center md:grid-cols-4 md:px-10">
          <div>
            <p className="flex items-center justify-center gap-1.5 text-3xl font-bold text-white">
              <BookOpen className="h-6 w-6 text-amber-300" /> {courses.length}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">Courses</p>
          </div>
          <div>
            <p className="flex items-center justify-center gap-1.5 text-3xl font-bold text-white">
              <Users className="h-6 w-6 text-pink-300" /> {totalStudents}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">Students</p>
          </div>
          <div>
            <p className="flex items-center justify-center gap-1.5 text-3xl font-bold text-white">
              <PlayCircle className="h-6 w-6 text-indigo-300" /> {totalLessons}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">Lessons</p>
          </div>
          <div>
            <p className="flex items-center justify-center gap-1.5 text-3xl font-bold text-white">
              <Layers className="h-6 w-6 text-orange-300" /> {CATEGORIES.length}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">Categories</p>
          </div>
        </div>
      </section>

      {/* Latest Courses */}
      {latestCourses.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-10 md:px-10">
          <h2 className="text-2xl font-bold text-neutral-900">Our Latest Courses</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {latestCourses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        </section>
      )}

      {/* Instructors */}
      {instructors.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-10 md:px-10">
          <h2 className="text-2xl font-bold text-neutral-900">Meet Our Instructors</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {instructors.map((inst) => (
              <div
                key={inst.name}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-neutral-900 bg-white p-5 text-center shadow-[3px_3px_0_0_#14110F]"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-neutral-900 bg-indigo-400 text-lg font-bold text-white">
                  {initials(inst.name)}
                </span>
                <p className="font-bold text-neutral-900">{inst.name}</p>
                <p className="text-xs font-semibold text-neutral-500">
                  {inst.count} course{inst.count === 1 ? '' : 's'}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA footer */}
      <footer className="border-t-2 border-neutral-900 bg-white px-6 py-10 text-center md:px-10">
        <h2 className="text-2xl font-bold text-neutral-900">Ready to start learning? 🎉</h2>
        <p className="mt-2 text-neutral-500">Create a free account and enroll in your first course today.</p>
        <Link
          to="/register"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-neutral-800"
        >
          Get Started Free <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-8 text-xs text-neutral-400">© {new Date().getFullYear()} Skillify. All rights reserved.</p>
      </footer>
    </div>
  );
}
