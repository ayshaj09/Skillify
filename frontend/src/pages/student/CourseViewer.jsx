import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Circle, FileText, Lock } from 'lucide-react';
import { getCourse, enrollInCourse } from '../../api/courses';
import { getCourseProgress, completeLesson } from '../../api/progress';
import { getYoutubeEmbedUrl } from '../../utils/youtube';
import { recordLessonCompletion, recordLastCourse } from '../../utils/streak';
import ProgressBar from '../../components/ProgressBar';

export default function CourseViewer() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const loadCourse = async () => {
    const courseData = await getCourse(id);
    setCourse(courseData);

    if (courseData.hasFullAccess) {
      const progress = await getCourseProgress(id);
      setCompletedLessons(progress.completedLessons.map(String));
      setActiveLessonId((current) => current ?? courseData.lessons[0]?._id);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadCourse().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const activeLesson = useMemo(
    () => course?.lessons.find((l) => l._id === activeLessonId),
    [course, activeLessonId]
  );

  useEffect(() => {
    if (course?.hasFullAccess && activeLesson) {
      recordLastCourse({
        courseId: id,
        courseTitle: course.title,
        lessonId: activeLesson._id,
        lessonTitle: activeLesson.title,
      });
    }
  }, [id, course, activeLesson]);

  const percentage = useMemo(() => {
    if (!course || course.lessons.length === 0) return 0;
    return Math.round((completedLessons.length / course.lessons.length) * 100);
  }, [course, completedLessons]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollInCourse(id);
      await loadCourse();
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    setMarking(true);
    try {
      const result = await completeLesson(id, activeLesson._id);
      setCompletedLessons(result.completedLessons.map(String));
      recordLessonCompletion();
    } finally {
      setMarking(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading course...</div>;
  }
  if (!course) {
    return <div className="p-10 text-center text-slate-500">Course not found.</div>;
  }

  if (!course.hasFullAccess) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-500">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">{course.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{course.description}</p>
        <p className="mt-1 text-xs text-slate-400">{course.lessons.length} lessons</p>
        <button
          onClick={handleEnroll}
          disabled={enrolling}
          className="mt-6 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60"
        >
          {enrolling ? 'Enrolling...' : 'Enroll to unlock this course 🔓'}
        </button>
        <p className="mt-4 text-sm">
          <Link to="/" className="text-indigo-600 hover:underline">
            &larr; Back to all courses
          </Link>
        </p>
      </div>
    );
  }

  const embedUrl = getYoutubeEmbedUrl(activeLesson?.youtubeUrl);

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Main content: video + resources */}
      <div className="flex-1 px-6 py-8">
        <Link to="/my-courses" className="text-sm text-indigo-600 hover:underline">
          &larr; My Courses
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{course.title}</h1>
        <ProgressBar percentage={percentage} className="mt-3 max-w-md" />

        {activeLesson ? (
          <div className="mt-6">
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-sm">
              {embedUrl ? (
                <iframe
                  key={activeLesson._id}
                  src={embedUrl}
                  title={activeLesson.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  Invalid video URL
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">{activeLesson.title}</h2>
              <button
                onClick={handleMarkComplete}
                disabled={marking || completedLessons.includes(activeLesson._id)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {completedLessons.includes(activeLesson._id) ? 'Completed 🎉' : 'Mark as complete'}
              </button>
            </div>

            {activeLesson.pdfUrl && (
              <a
                href={activeLesson.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-fit items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm text-slate-700 transition hover:border-indigo-300"
              >
                <FileText className="h-4 w-4 text-indigo-600" />
                Download resource (PDF)
              </a>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-500">This course has no lessons yet.</p>
        )}
      </div>

      {/* Sidebar: lesson list */}
      <aside className="w-full shrink-0 border-t border-indigo-100 bg-white/70 lg:w-80 lg:border-l lg:border-t-0">
        <h3 className="px-5 py-4 text-sm font-semibold text-slate-900">Course Content 📖</h3>
        <ul className="divide-y divide-slate-100">
          {course.lessons.map((lesson, index) => {
            const isDone = completedLessons.includes(lesson._id);
            const isActive = lesson._id === activeLessonId;
            return (
              <li key={lesson._id}>
                <button
                  onClick={() => setActiveLessonId(lesson._id)}
                  className={`flex w-full items-start gap-3 px-5 py-3 text-left text-sm transition ${
                    isActive ? 'bg-indigo-50' : 'hover:bg-slate-50'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-500" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <span className={isActive ? 'font-semibold text-indigo-700' : 'text-slate-700'}>
                    {index + 1}. {lesson.title}
                    <span className="ml-1.5 text-xs text-slate-400">({lesson.duration}m)</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
