import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Users, BookOpen, Search, TrendingUp, Sparkles, Plus } from 'lucide-react';
import { listCourses, deleteCourse, getCourseStudents } from '../../api/courses';
import { getCategoryMeta } from '../../utils/courseVisuals';
import ProgressRing from '../../components/ProgressRing';
import CreateCourseDrawer from '../../components/CreateCourseDrawer';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'empty', label: 'Not Started' },
];

function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = async () => {
    const list = await listCourses();
    const enriched = await Promise.all(
      list.map(async (course) => {
        try {
          const { students } = await getCourseStudents(course._id);
          const avgPercentage =
            students.length === 0
              ? 0
              : Math.round(students.reduce((sum, s) => sum + s.percentage, 0) / students.length);
          return { ...course, students, studentCount: students.length, avgPercentage };
        } catch {
          return { ...course, students: [], studentCount: 0, avgPercentage: 0 };
        }
      })
    );
    setCourses(enriched);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleDelete = async (courseId, title) => {
    if (!window.confirm(`Delete "${title}"? This also removes all student enrollments and progress for it.`)) {
      return;
    }
    setDeletingId(courseId);
    try {
      await deleteCourse(courseId);
      setCourses((prev) => prev.filter((c) => c._id !== courseId));
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreated = (course) => {
    setCourses((prev) => [
      {
        _id: course._id,
        title: course.title,
        description: course.description,
        category: course.category || 'General',
        lessonCount: course.lessons.length,
        totalDuration: course.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
        createdAt: course.createdAt,
        students: [],
        studentCount: 0,
        avgPercentage: 0,
      },
      ...prev,
    ]);
    setDrawerOpen(false);
  };

  const stats = useMemo(() => {
    const totalCourses = courses.length;
    const totalLessons = courses.reduce((sum, c) => sum + c.lessonCount, 0);
    const learnerIds = new Set();
    let percentageSum = 0;
    let enrollmentCount = 0;
    courses.forEach((c) => {
      c.students.forEach((s) => {
        learnerIds.add(s.student._id);
        percentageSum += s.percentage;
        enrollmentCount += 1;
      });
    });
    const completionRate = enrollmentCount === 0 ? 0 : Math.round(percentageSum / enrollmentCount);
    return { totalCourses, totalLessons, activeLearners: learnerIds.size, completionRate };
  }, [courses]);

  const maxStudentCount = useMemo(
    () => courses.reduce((max, c) => Math.max(max, c.studentCount), 0),
    [courses]
  );

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesSearch =
        !query ||
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && c.studentCount > 0) ||
        (filter === 'empty' && c.studentCount === 0);
      return matchesSearch && matchesFilter;
    });
  }, [courses, search, filter]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-8 shadow-sm backdrop-blur-md">
        <div className="pointer-events-none absolute -left-10 -top-16 h-56 w-56 animate-pulse rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 -bottom-16 h-56 w-56 animate-pulse rounded-full bg-cyan-300/30 blur-3xl [animation-delay:1s]" />
        <div className="pointer-events-none absolute right-1/3 top-0 h-40 w-40 animate-pulse rounded-full bg-fuchsia-300/20 blur-3xl [animation-delay:0.5s]" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              Course Command Center <Sparkles className="h-6 w-6 text-fuchsia-500" />
            </h1>
            <p className="mt-1 text-slate-500">Manage the courses available on Skillify.</p>
          </div>
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            New Course
          </button>
        </div>

        <div className="relative mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Courses</p>
              <p className="text-xl font-bold text-slate-900">{stats.totalCourses}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Active Learners</p>
              <p className="text-xl font-bold text-slate-900">{stats.activeLearners}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-600">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Avg. Completion</p>
              <p className="text-xl font-bold text-slate-900">{stats.completionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search + filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses..."
            className="w-full rounded-xl border border-slate-200 bg-white/80 py-2 pl-9 pr-3 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/70 p-1 shadow-sm backdrop-blur-md">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                filter === f.value
                  ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-indigo-200 bg-white/70 p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-indigo-300" />
          <p className="mt-3 text-sm text-slate-500">No courses yet. Create your first one.</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-indigo-200 bg-white/70 p-10 text-center">
          <Search className="mx-auto h-10 w-10 text-indigo-300" />
          <p className="mt-3 text-sm text-slate-500">No courses match your search.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredCourses.map((course) => {
            const { emoji, icon: Icon, colors } = getCategoryMeta(course.category);
            const isNew = Date.now() - new Date(course.createdAt).getTime() < WEEK_MS;
            const isPopular = maxStudentCount > 0 && course.studentCount === maxStudentCount;
            const visibleAvatars = course.students.slice(0, 3);
            const overflow = course.studentCount - visibleAvatars.length;

            return (
              <div
                key={course._id}
                className="group overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${colors.bar}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.iconBadge}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/admin/courses/${course._id}`}
                          className="font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {course.title}
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{course.description}</p>
                      </div>
                    </div>
                    <ProgressRing percentage={course.avgPercentage} size={48} strokeWidth={4} colorClass={colors.ring}>
                      <span className="text-[10px] font-bold text-slate-700">{course.avgPercentage}%</span>
                    </ProgressRing>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colors.badge}`}>
                      {emoji} {course.category}
                    </span>
                    {isPopular && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-600">
                        🔥 Popular
                      </span>
                    )}
                    {isNew && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        🌱 New
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                      {course.lessonCount} lessons
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center">
                      {visibleAvatars.length === 0 ? (
                        <span className="text-xs text-slate-400">No students yet</span>
                      ) : (
                        <div className="flex items-center -space-x-2">
                          {visibleAvatars.map((s) => (
                            <span
                              key={s.student._id}
                              title={s.student.name}
                              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-500 text-[10px] font-bold text-white"
                            >
                              {initials(s.student.name)}
                            </span>
                          ))}
                          {overflow > 0 && (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-300 text-[10px] font-bold text-slate-700">
                              +{overflow}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/courses/${course._id}`}
                        className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700 transition hover:bg-indigo-100"
                      >
                        <Users className="h-4 w-4" />
                        Progress
                      </Link>
                      <button
                        onClick={() => handleDelete(course._id, course.title)}
                        disabled={deletingId === course._id}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateCourseDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onCreated={handleCreated} />
    </div>
  );
}
