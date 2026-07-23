import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getMyCourses } from '../../api/progress';
import { getCategoryMeta } from '../../utils/courseVisuals';
import ProgressBar from '../../components/ProgressBar';
import SectionToggle from '../../components/SectionToggle';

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
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Courses 📚</h1>
          <p className="mt-1 text-slate-500">Track your progress across every course you're enrolled in.</p>
        </div>
        <SectionToggle />
      </div>

      {courses.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-fuchsia-200 bg-white/70 p-10 text-center">
          <span className="text-4xl">🌱</span>
          <p className="mt-3 text-sm text-slate-500">
            You haven't enrolled in any courses yet.{' '}
            <Link to="/" className="font-medium text-indigo-600 hover:underline">
              Browse courses
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {courses.map(({ course, completedCount, totalLessons, percentage, nextLesson }) => {
            const { emoji, icon: Icon, colors } = getCategoryMeta(course.category);
            const isComplete = totalLessons > 0 && completedCount === totalLessons;
            return (
              <Link
                key={course._id}
                to={`/courses/${course._id}`}
                className="group overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${colors.bar}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.iconBadge}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-semibold text-slate-900">{course.title}</h2>
                        <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${colors.badge}`}>
                          {emoji} {course.category || 'General'}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-50 px-2 py-1 text-xs text-slate-500">
                      {completedCount}/{totalLessons}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-1 text-sm text-slate-500">{course.description}</p>
                  <ProgressBar percentage={percentage} className="mt-3" />

                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        {isComplete ? 'All done!' : 'Next up'}
                      </p>
                      <p className="truncate text-sm font-medium text-slate-700">
                        {isComplete ? '🎉 Course complete' : nextLesson?.title || '—'}
                      </p>
                    </div>
                    {!isComplete && nextLesson && (
                      <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500 transition group-hover:translate-x-1" />
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
