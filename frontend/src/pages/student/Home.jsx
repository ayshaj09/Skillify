import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, PlayCircle, CheckCircle2 } from 'lucide-react';
import { listCourses, enrollInCourse } from '../../api/courses';

export default function Home() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState('');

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

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading courses...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Explore Courses</h1>
      <p className="mt-1 text-slate-500">Browse everything available and start learning.</p>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {courses.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">No courses have been published yet.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex h-32 items-center justify-center rounded-lg bg-indigo-50">
                <BookOpen className="h-10 w-10 text-indigo-300" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">{course.title}</h2>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
                {course.description}
              </p>
              <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <PlayCircle className="h-3.5 w-3.5" /> {course.lessonCount} lessons
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {course.totalDuration} min
                </span>
              </div>

              {course.isEnrolled ? (
                <button
                  onClick={() => navigate(`/courses/${course._id}`)}
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  <CheckCircle2 className="h-4 w-4" /> Continue
                </button>
              ) : (
                <button
                  onClick={() => handleEnroll(course._id)}
                  disabled={enrollingId === course._id}
                  className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {enrollingId === course._id ? 'Enrolling...' : 'Enroll Now'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
