import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, PlayCircle, CheckCircle2, Flame, ArrowRight, Compass } from 'lucide-react';
import { listCourses, enrollInCourse } from '../../api/courses';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, getCategoryMeta } from '../../utils/courseVisuals';
import { WEEKLY_GOAL, getWeeklyCompletionCount, getLastCourse } from '../../utils/streak';
import ProgressRing from '../../components/ProgressRing';
import SectionToggle from '../../components/SectionToggle';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const weeklyCount = getWeeklyCompletionCount();
  const lastCourse = getLastCourse();

  useEffect(() => {
    listCourses()
      .then(setCourses)
      .catch(() => setError('Failed to load courses.'))
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      await enrollInCourse(courseId);
      navigate(`/courses/${courseId}`);
    } catch {
      setError('Failed to enroll. Please try again.');
      setEnrollingId(null);
    }
  };

  const availableCategories = useMemo(() => {
    const present = new Set(courses.map((c) => c.category || 'General'));
    return CATEGORIES.filter((c) => present.has(c.value));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (activeCategory === 'All') return courses;
    return courses.filter((c) => (c.category || 'General') === activeCategory);
  }, [courses, activeCategory]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-indigo-100 via-fuchsia-50 to-cyan-100 p-8 shadow-sm">
        <div className="pointer-events-none absolute -left-12 -top-16 h-56 w-56 animate-pulse rounded-full bg-indigo-300/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 -bottom-20 h-64 w-64 animate-pulse rounded-full bg-cyan-300/40 blur-3xl [animation-delay:1s]" />
        <div className="pointer-events-none absolute right-1/4 top-0 h-40 w-40 animate-pulse rounded-full bg-fuchsia-300/30 blur-3xl [animation-delay:0.5s]" />

        <div className="relative">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}! 🎉
          </h1>
          <p className="mt-1 text-slate-600">Ready to pick up where you left off?</p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Weekly goal */}
            <div className="flex items-center gap-4 rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm backdrop-blur-md">
              <ProgressRing
                percentage={Math.min(100, (weeklyCount / WEEKLY_GOAL) * 100)}
                colorClass="text-fuchsia-500"
              >
                <Flame className="h-5 w-5 text-fuchsia-500" />
              </ProgressRing>
              <div>
                <p className="text-xs font-medium text-slate-500">This week's goal</p>
                <p className="text-lg font-bold text-slate-900">
                  {weeklyCount}/{WEEKLY_GOAL} lessons
                </p>
              </div>
            </div>

            {/* Continue learning */}
            {lastCourse ? (
              <button
                onClick={() => navigate(`/courses/${lastCourse.courseId}`)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/80 p-4 text-left shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Continue learning</p>
                  <p className="truncate font-semibold text-slate-900">{lastCourse.courseTitle}</p>
                  {lastCourse.lessonTitle && (
                    <p className="truncate text-xs text-slate-500">{lastCourse.lessonTitle}</p>
                  )}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-sm">
                  <PlayCircle className="h-5 w-5" />
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-white/60 bg-white/60 p-4 text-slate-500 shadow-sm">
                <Compass className="h-6 w-6 text-indigo-400" />
                <p className="text-sm">Enroll in a course below to get started!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <SectionToggle />
      </div>

      {/* Category chips */}
      {availableCategories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory('All')}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              activeCategory === 'All'
                ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow'
                : 'bg-white/70 text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          {availableCategories.map(({ value, emoji }) => (
            <button
              key={value}
              onClick={() => setActiveCategory(value)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                activeCategory === value
                  ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow'
                  : 'bg-white/70 text-slate-600 hover:text-slate-900'
              }`}
            >
              {emoji} {value}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}

      {filteredCourses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-indigo-200 bg-white/70 p-10 text-center">
          <span className="text-4xl">🎨</span>
          <p className="mt-3 text-sm text-slate-500">No courses to show here yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const { emoji, icon: Icon, colors } = getCategoryMeta(course.category);
            return (
              <div
                key={course._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className={`flex h-28 items-center justify-center bg-gradient-to-br ${colors.banner}`}>
                  <Icon className={`h-10 w-10 ${colors.ring}`} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${colors.badge}`}>
                    {emoji} {course.category || 'General'}
                  </span>
                  <h2 className="mt-2 text-base font-semibold text-slate-900">{course.title}</h2>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{course.description}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 font-medium text-slate-500">
                      <PlayCircle className="h-3.5 w-3.5" /> {course.lessonCount} lessons
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {course.totalDuration} min
                    </span>
                  </div>

                  {course.isEnrolled ? (
                    <button
                      onClick={() => navigate(`/courses/${course._id}`)}
                      className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Continue
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course._id)}
                      disabled={enrollingId === course._id}
                      className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60"
                    >
                      {enrollingId === course._id ? 'Enrolling...' : (
                        <>
                          Enroll Now <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
