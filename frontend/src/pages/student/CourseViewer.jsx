import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Circle, FileText, Lock, PlayCircle, User } from 'lucide-react';
import { getCourse, enrollInCourse } from '../../api/courses';
import { getCourseProgress, completeLesson, submitQuiz } from '../../api/progress';
import { getYoutubeEmbedUrl } from '../../utils/youtube';
import { recordLessonCompletion, recordLastCourse } from '../../utils/streak';
import { useAuth } from '../../context/AuthContext';
import ProgressBar from '../../components/ProgressBar';
import QuizPanel from '../../components/QuizPanel';

export default function CourseViewer() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [quizResults, setQuizResults] = useState({});
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const loadCourse = async () => {
    const courseData = await getCourse(id);
    setCourse(courseData);
    setActiveLessonId((current) => current ?? courseData.lessons[0]?._id);

    // Teachers previewing their course have no Progress document (they never
    // "enroll"), so only fetch/track progress for actual students.
    if (courseData.hasFullAccess && isStudent) {
      const progress = await getCourseProgress(id);
      setCompletedLessons(progress.completedLessons.map(String));
      setQuizResults(
        Object.fromEntries((progress.quizResults || []).map((r) => [String(r.lesson), r]))
      );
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
    if (course?.hasFullAccess && activeLesson && isStudent) {
      recordLastCourse(user?._id, {
        courseId: id,
        courseTitle: course.title,
        lessonId: activeLesson._id,
        lessonTitle: activeLesson.title,
      });
    }
  }, [id, course, activeLesson, user?._id, isStudent]);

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
      recordLessonCompletion(user?._id);
    } finally {
      setMarking(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-neutral-500">Loading course...</div>;
  }
  if (!course) {
    return <div className="p-10 text-center text-neutral-500">Course not found.</div>;
  }

  const embedUrl = getYoutubeEmbedUrl(activeLesson?.youtubeUrl);
  const activeLessonLocked = activeLesson && !activeLesson.youtubeUrl;

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Main content: video + resources */}
      <div className="flex-1 px-6 py-8">
        <Link
          to={isTeacher ? '/teacher' : '/'}
          className="text-sm font-semibold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4"
        >
          &larr; {isTeacher ? 'Back to Dashboard' : 'All Courses'}
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-neutral-900">{course.title}</h1>
          {isTeacher && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900">
              👀 Preview Mode
            </span>
          )}
        </div>
        {course.instructor?.name && (
          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-neutral-500">
            <User className="h-3.5 w-3.5" /> By: {course.instructor.name}
          </p>
        )}
        {course.hasFullAccess && isStudent ? (
          <ProgressBar percentage={percentage} className="mt-3 max-w-md" />
        ) : (
          <p className="mt-2 text-sm text-neutral-500">{course.description}</p>
        )}

        {!course.hasFullAccess && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-neutral-900 bg-amber-100 px-5 py-4">
            <div>
              <p className="font-bold text-neutral-900">Unlock all {course.lessons.length} lessons</p>
              <p className="text-sm text-neutral-700">
                Enroll for free to track progress and access every lesson.
              </p>
            </div>
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="shrink-0 rounded-full bg-neutral-900 px-5 py-2 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now 🔓'}
            </button>
          </div>
        )}

        {activeLesson ? (
          <div className="mt-6">
            <div className="aspect-video w-full overflow-hidden rounded-2xl border-2 border-neutral-900 bg-black">
              {activeLessonLocked ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-neutral-400">
                  <Lock className="h-8 w-8" />
                  <p className="text-sm">Enroll to unlock this lesson</p>
                </div>
              ) : embedUrl ? (
                <iframe
                  key={activeLesson._id}
                  src={embedUrl}
                  title={activeLesson.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                  Invalid video URL
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-neutral-900">{activeLesson.title}</h2>
              {course.hasFullAccess && isStudent && (
                <button
                  onClick={handleMarkComplete}
                  disabled={marking || completedLessons.includes(activeLesson._id)}
                  className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completedLessons.includes(activeLesson._id) ? 'Completed 🎉' : 'Mark as complete'}
                </button>
              )}
            </div>

            {course.hasFullAccess && isStudent && activeLesson.quiz?.length > 0 && (
              <QuizPanel
                key={activeLesson._id}
                quiz={activeLesson.quiz}
                existingResult={quizResults[activeLesson._id]}
                onSubmit={async (answers) => {
                  const result = await submitQuiz(id, activeLesson._id, answers);
                  setQuizResults((prev) => ({ ...prev, [activeLesson._id]: result }));
                  return result;
                }}
              />
            )}

            {activeLesson.pdfUrl && (
              <a
                href={activeLesson.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-fit items-center gap-2 rounded-xl border-2 border-neutral-900 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
              >
                <FileText className="h-4 w-4 text-neutral-900" />
                Download resource (PDF)
              </a>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-neutral-500">This course has no lessons yet.</p>
        )}
      </div>

      {/* Sidebar: lesson list */}
      <aside className="w-full shrink-0 border-t-2 border-neutral-900 bg-white lg:w-80 lg:border-l-2 lg:border-t-0">
        <h3 className="px-5 py-4 text-sm font-bold text-neutral-900">Course Content 📖</h3>
        <ul className="divide-y-2 divide-neutral-900">
          {course.lessons.map((lesson, index) => {
            const isDone = completedLessons.includes(lesson._id);
            const isActive = lesson._id === activeLessonId;
            const isLocked = !course.hasFullAccess && !lesson.isPreview;

            return (
              <li key={lesson._id}>
                <button
                  onClick={() => !isLocked && setActiveLessonId(lesson._id)}
                  disabled={isLocked}
                  className={`flex w-full items-start gap-3 px-5 py-3 text-left text-sm transition ${
                    isLocked
                      ? 'cursor-not-allowed opacity-50'
                      : isActive
                        ? 'bg-amber-100'
                        : 'hover:bg-neutral-50'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                  ) : isDone ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300" />
                  )}
                  <span className={isActive ? 'font-bold text-neutral-900' : 'font-medium text-neutral-700'}>
                    {index + 1}. {lesson.title}
                    <span className="ml-1.5 text-xs text-neutral-400">({lesson.duration}m)</span>
                    {lesson.isPreview && !course.hasFullAccess && (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        <PlayCircle className="h-2.5 w-2.5" /> Preview
                      </span>
                    )}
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
