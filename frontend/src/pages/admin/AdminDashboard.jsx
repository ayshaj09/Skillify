import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2, Users, BookOpen } from 'lucide-react';
import { listCourses, deleteCourse } from '../../api/courses';

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const load = () => listCourses().then(setCourses);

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

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Courses</h1>
          <p className="mt-1 text-slate-500">Manage the courses available on Skillify.</p>
        </div>
        <Link
          to="/admin/courses/new"
          className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          New Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">No courses yet. Create your first one.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="min-w-0">
                <Link
                  to={`/admin/courses/${course._id}`}
                  className="font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {course.title}
                </Link>
                <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{course.description}</p>
                <p className="mt-1 text-xs text-slate-400">{course.lessonCount} lessons</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to={`/admin/courses/${course._id}`}
                  className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100"
                >
                  <Users className="h-4 w-4" />
                  Progress
                </Link>
                <button
                  onClick={() => handleDelete(course._id, course.title)}
                  disabled={deletingId === course._id}
                  className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
