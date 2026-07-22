import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { getMyCourses } from '../../api/progress';
import ProgressBar from '../../components/ProgressBar';

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyCourses()
      .then(setCourses)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading your courses...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">My Courses</h1>
      <p className="mt-1 text-slate-500">Track your progress across every course you're enrolled in.</p>

      {courses.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">
            You haven't enrolled in any courses yet.{' '}
            <Link to="/" className="font-medium text-indigo-600 hover:underline">
              Browse courses
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {courses.map(({ course, completedCount, totalLessons, percentage }) => (
            <Link
              key={course._id}
              to={`/courses/${course._id}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">{course.title}</h2>
                <span className="text-xs text-slate-400">
                  {completedCount}/{totalLessons} lessons
                </span>
              </div>
              <p className="mt-1 line-clamp-1 text-sm text-slate-500">{course.description}</p>
              <ProgressBar percentage={percentage} className="mt-3" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
