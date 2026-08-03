import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Users, BookOpen, Search, TrendingUp, Sparkles, Plus, Pencil } from 'lucide-react';
import { listCourses, deleteCourse, getCourse, getCourseStudents } from '../../api/courses';
import { getCategoryMeta } from '../../utils/courseVisuals';
import ProgressRing from '../../components/ProgressRing';
import CourseDrawer from '../../components/CourseDrawer';
import DoodleArrow from '../../components/DoodleArrow';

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

export default function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [loadingEditId, setLoadingEditId] = useState(null);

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

  const handleAddClick = () => {
    setEditingCourse(null);
    setDrawerOpen(true);
  };

  const handleEditClick = async (courseId) => {
    setLoadingEditId(courseId);
    try {
      const full = await getCourse(courseId);
      setEditingCourse(full);
      setDrawerOpen(true);
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setEditingCourse(null);
  };

  const handleSaved = (result, isEditing) => {
    if (isEditing) {
      setCourses((prev) =>
        prev.map((c) =>
          c._id === result._id
            ? {
                ...c,
                title: result.title,
                description: result.description,
                category: result.category || 'General',
                thumbnailUrl: result.thumbnailUrl,
                lessonCount: result.lessons.length,
                totalDuration: result.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
              }
            : c
        )
      );
    } else {
      setCourses((prev) => [
        {
          _id: result._id,
          title: result.title,
          description: result.description,
          category: result.category || 'General',
          thumbnailUrl: result.thumbnailUrl,
          lessonCount: result.lessons.length,
          totalDuration: result.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
          createdAt: result.createdAt,
          students: [],
          studentCount: 0,
          avgPercentage: 0,
        },
        ...prev,
      ]);
    }
    handleDrawerClose();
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
    return <div className="p-10 text-center text-neutral-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-neutral-900 bg-white p-8 shadow-[6px_6px_0_0_#14110F]">
        <DoodleArrow className="pointer-events-none absolute -right-4 -top-4 hidden h-20 w-28 rotate-6 text-neutral-900/15 md:block" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold text-neutral-900">
              Teacher Dashboard <Sparkles className="h-6 w-6 text-pink-500" />
            </h1>
            <p className="mt-1 text-neutral-500">Manage the courses you've created on Skillify.</p>
          </div>
          <button
            onClick={handleAddClick}
            className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
        </div>

        <div className="relative mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border-2 border-neutral-900 bg-indigo-100 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-neutral-600">Total Courses</p>
              <p className="text-xl font-bold text-neutral-900">{stats.totalCourses}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-neutral-900 bg-amber-100 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-neutral-900">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-neutral-600">Active Learners</p>
              <p className="text-xl font-bold text-neutral-900">{stats.activeLearners}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-neutral-900 bg-pink-100 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-400 text-white">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-neutral-600">Avg. Completion</p>
              <p className="text-xl font-bold text-neutral-900">{stats.completionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search + filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses..."
            className="w-full rounded-full border-2 border-neutral-900 bg-white py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border-2 border-neutral-900 bg-white p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                filter === f.value ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-neutral-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm text-neutral-500">No courses yet. Create your first one.</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-neutral-300 bg-white p-10 text-center">
          <Search className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm text-neutral-500">No courses match your search.</p>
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
                className="overflow-hidden rounded-2xl border-2 border-neutral-900 bg-white shadow-[4px_4px_0_0_#14110F] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#14110F]"
              >
                <div className={`h-1.5 w-full ${colors.bar}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {course.thumbnailUrl ? (
                        <img
                          src={course.thumbnailUrl}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-xl border-2 border-neutral-900 object-cover"
                        />
                      ) : (
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.iconBadge}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <Link
                          to={`/teacher/courses/${course._id}/preview`}
                          className="font-bold text-neutral-900 hover:underline"
                        >
                          {course.title}
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-sm text-neutral-500">{course.description}</p>
                      </div>
                    </div>
                    <ProgressRing percentage={course.avgPercentage} size={48} strokeWidth={4} colorClass={colors.ring} trackClass="text-neutral-100">
                      <span className="text-[10px] font-bold text-neutral-700">{course.avgPercentage}%</span>
                    </ProgressRing>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${colors.badge}`}>
                      {emoji} {course.category}
                    </span>
                    {isPopular && (
                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                        🔥 Popular
                      </span>
                    )}
                    {isNew && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                        🌱 New
                      </span>
                    )}
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-500">
                      {course.lessonCount} lessons
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center">
                      {visibleAvatars.length === 0 ? (
                        <span className="text-xs text-neutral-400">No students yet</span>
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
                            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-neutral-300 text-[10px] font-bold text-neutral-700">
                              +{overflow}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditClick(course._id)}
                        disabled={loadingEditId === course._id}
                        className="flex items-center gap-1.5 rounded-full border-2 border-neutral-900 px-3 py-1.5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-900 hover:text-white disabled:opacity-50"
                      >
                        <Pencil className="h-4 w-4" />
                        {loadingEditId === course._id ? 'Loading...' : 'Edit'}
                      </button>
                      <Link
                        to={`/teacher/courses/${course._id}`}
                        className="flex items-center gap-1.5 rounded-full border-2 border-neutral-900 px-3 py-1.5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
                      >
                        <Users className="h-4 w-4" />
                        Course Progress
                      </Link>
                      <button
                        onClick={() => handleDelete(course._id, course.title)}
                        disabled={deletingId === course._id}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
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

      <CourseDrawer open={drawerOpen} onClose={handleDrawerClose} onSaved={handleSaved} course={editingCourse} />
    </div>
  );
}
