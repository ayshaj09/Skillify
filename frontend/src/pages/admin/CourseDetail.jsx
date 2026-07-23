import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { getCourseStudents } from '../../api/courses';
import ProgressBar from '../../components/ProgressBar';

export default function CourseDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourseStudents(id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading...</div>;
  }
  if (!data) {
    return <div className="p-10 text-center text-slate-500">Course not found.</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">
        &larr; Back to courses
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{data.course.title}</h1>
      <p className="mt-1 text-slate-500">Student enrollment &amp; progress.</p>

      {data.students.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-indigo-200 bg-white/70 p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-indigo-300" />
          <p className="mt-3 text-sm text-slate-500">No students enrolled yet.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {data.students.map(({ student, completedCount, totalLessons, percentage }) => (
            <div
              key={student._id}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">{student.name}</p>
                  <p className="text-xs text-slate-400">{student.email}</p>
                </div>
                <span className="rounded-full bg-slate-50 px-2 py-1 text-xs text-slate-500">
                  {completedCount}/{totalLessons} lessons
                </span>
              </div>
              <ProgressBar percentage={percentage} className="mt-3" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
