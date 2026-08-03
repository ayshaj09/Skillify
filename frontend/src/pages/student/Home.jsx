import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, PlayCircle, CheckCircle2, Flame, ArrowRight, Compass, User } from 'lucide-react';
import { listCourses, enrollInCourse } from '../../api/courses';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, getCategoryMeta } from '../../utils/courseVisuals';
import { WEEKLY_GOAL, getWeeklyCompletionCount, getLastCourse } from '../../utils/streak';
import ProgressRing from '../../components/ProgressRing';
import DoodleArrow from '../../components/DoodleArrow';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState(user?.preferences?.focusArea || 'All');

  const weeklyCount = getWeeklyCompletionCount(user?._id);
  const lastCourse = getLastCourse(user?._id);
  const weeklyGoal = user?.preferences?.goalLessonsPerWeek || WEEKLY_GOAL;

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
    return <div className="p-10 text-center text-neutral-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
        <DoodleArrow className="pointer-events-none absolute -right-4 -top-2 hidden h-20 w-28 rotate-12 text-neutral-900/15 md:block" />

        <div className="relative">
          <h1 className="text-3xl font-bold text-neutral-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}! 🎉
          </h1>
          <p className="mt-1 text-neutral-500">Ready to pick up where you left off?</p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Weekly goal */}
            <div className="flex items-center gap-4 rounded-2xl border-2 border-neutral-900 bg-pink-100 p-4">
              <ProgressRing
                percentage={Math.min(100, (weeklyCount / weeklyGoal) * 100)}
                colorClass="text-pink-500"
                trackClass="text-white"
              >
                <Flame className="h-5 w-5 text-pink-500" />
              </ProgressRing>
              <div>
                <p className="text-xs font-semibold text-neutral-600">This week's goal</p>
                <p className="text-lg font-bold text-neutral-900">
                  {weeklyCount}/{weeklyGoal} lessons
                </p>
              </div>
            </div>

            {/* Continue learning */}
            {lastCourse ? (
              <button
                onClick={() => navigate(`/courses/${lastCourse.courseId}`)}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-neutral-900 bg-amber-100 p-4 text-left transition hover:-translate-y-0.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-neutral-600">Continue learning</p>
                  <p className="truncate font-bold text-neutral-900">{lastCourse.courseTitle}</p>
                  {lastCourse.lessonTitle && (
                    <p className="truncate text-xs text-neutral-500">{lastCourse.lessonTitle}</p>
                  )}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-neutral-900 bg-neutral-900 text-white">
                  <PlayCircle className="h-5 w-5" />
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-4 text-neutral-500">
                <Compass className="h-6 w-6 text-neutral-400" />
                <p className="text-sm">Enroll in a course below to get started!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category chips */}
      {availableCategories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory('All')}
            className={`rounded-full border-2 border-neutral-900 px-3.5 py-1.5 text-sm font-bold transition ${
              activeCategory === 'All'
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            All
          </button>
          {availableCategories.map(({ value, emoji }) => (
            <button
              key={value}
              onClick={() => setActiveCategory(value)}
              className={`rounded-full border-2 border-neutral-900 px-3.5 py-1.5 text-sm font-bold transition ${
                activeCategory === value
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {emoji} {value}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
          {error}
        </div>
      )}

      {filteredCourses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-neutral-300 bg-white p-10 text-center">
          <span className="text-4xl">🎨</span>
          <p className="mt-3 text-sm text-neutral-500">No courses to show here yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const { emoji, icon: Icon, colors } = getCategoryMeta(course.category);
            return (
              <div
                key={course._id}
                onClick={() => navigate(`/courses/${course._id}`)}
                className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-neutral-900 bg-white shadow-[4px_4px_0_0_#14110F] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#14110F]"
              >
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt="" className="h-28 w-full border-b-2 border-neutral-900 object-cover" />
                ) : (
                  <div className={`flex h-28 items-center justify-center border-b-2 border-neutral-900 ${colors.banner}`}>
                    <Icon className="h-10 w-10 text-white" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-bold ${colors.badge}`}>
                    {emoji} {course.category || 'General'}
                  </span>
                  <h2 className="mt-2 text-base font-bold text-neutral-900">{course.title}</h2>
                  {course.instructor?.name && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-neutral-500">
                      <User className="h-3 w-3" /> By: {course.instructor.name}
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-neutral-500">{course.description}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 font-semibold text-neutral-600">
                      <PlayCircle className="h-3.5 w-3.5" /> {course.lessonCount} lessons
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 font-semibold text-neutral-600">
                      <Clock className="h-3.5 w-3.5" /> {course.totalDuration} min
                    </span>
                  </div>

                  {course.isEnrolled ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/courses/${course._id}`);
                      }}
                      className={`mt-4 flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-white transition ${
                        course.percentage === 100
                          ? 'bg-emerald-500 hover:bg-emerald-600'
                          : 'bg-neutral-900 hover:bg-neutral-800'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {course.percentage === 100 ? 'Completed' : 'Continue'}
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnroll(course._id);
                      }}
                      disabled={enrollingId === course._id}
                      className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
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
