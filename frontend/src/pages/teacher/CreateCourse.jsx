import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { createCourse } from '../../api/courses';
import { CATEGORIES, getCategoryMeta } from '../../utils/courseVisuals';
import LessonPdfField from '../../components/LessonPdfField';
import ThumbnailUploadField from '../../components/ThumbnailUploadField';

const emptyLesson = { title: '', youtubeUrl: '', pdfUrl: '', pdfKey: '', pdfFileName: '', duration: '' };

export default function CreateCourse() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [thumbnail, setThumbnail] = useState({ thumbnailKey: '', thumbnailUrl: '' });
  const [lessons, setLessons] = useState([{ ...emptyLesson }]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateLesson = (index, field, value) => {
    setLessons((prev) =>
      prev.map((lesson, i) => (i === index ? { ...lesson, [field]: value } : lesson))
    );
  };

  const patchLesson = (index, patch) => {
    setLessons((prev) =>
      prev.map((lesson, i) => (i === index ? { ...lesson, ...patch } : lesson))
    );
  };

  const addLesson = () => setLessons((prev) => [...prev, { ...emptyLesson }]);

  const removeLesson = (index) =>
    setLessons((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title,
        description,
        category,
        thumbnailKey: thumbnail.thumbnailKey,
        lessons: lessons.map((l) => ({
          title: l.title,
          youtubeUrl: l.youtubeUrl,
          pdfUrl: l.pdfUrl,
          pdfKey: l.pdfKey,
          duration: Number(l.duration) || 0,
        })),
      };
      const course = await createCourse(payload);
      navigate(`/teacher/courses/${course._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/teacher" className="text-sm font-semibold text-neutral-900 underline decoration-amber-400 decoration-4 underline-offset-4">
        &larr; Back to courses
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-neutral-900">Create a Course ✨</h1>

      {error && (
        <div className="mt-4 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="rounded-2xl border-2 border-neutral-900 bg-white p-6 shadow-[4px_4px_0_0_#14110F]">
          <div>
            <label className="mb-1 block text-sm font-semibold text-neutral-700">Course Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              placeholder="e.g. React for Beginners"
            />
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm font-semibold text-neutral-700">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              placeholder="What will students learn in this course?"
            />
          </div>
          <div className="mt-4">
            <ThumbnailUploadField
              thumbnailUrl={thumbnail.thumbnailUrl}
              onChange={(patch) => setThumbnail((p) => ({ ...p, ...patch }))}
            />
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-neutral-700">Category</label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {CATEGORIES.map(({ value, emoji, icon: Icon }) => {
                const { colors } = getCategoryMeta(value);
                const isSelected = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-xs font-bold transition ${
                      isSelected ? colors.picker : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>
                      {emoji} {value}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-neutral-900">Lessons 🎬</h2>
            <button
              type="button"
              onClick={addLesson}
              className="flex items-center gap-1.5 rounded-full border-2 border-neutral-900 px-3 py-1.5 text-sm font-bold text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
            >
              <Plus className="h-4 w-4" />
              Add Lesson
            </button>
          </div>

          {lessons.map((lesson, index) => (
            <div key={index} className="rounded-2xl border-2 border-neutral-900 bg-white p-5 shadow-[4px_4px_0_0_#14110F]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-500">Lesson {index + 1}</span>
                {lessons.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLesson(index)}
                    className="text-orange-500 hover:text-orange-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={lesson.title}
                  onChange={(e) => updateLesson(index, 'title', e.target.value)}
                  placeholder="Lesson title"
                  className="rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 sm:col-span-2"
                />
                <input
                  required
                  value={lesson.youtubeUrl}
                  onChange={(e) => updateLesson(index, 'youtubeUrl', e.target.value)}
                  placeholder="YouTube URL (https://youtube.com/watch?v=...)"
                  className="rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 sm:col-span-2"
                />
                <div className="sm:col-span-2">
                  <LessonPdfField
                    pdfKey={lesson.pdfKey}
                    pdfUrl={lesson.pdfUrl}
                    pdfFileName={lesson.pdfFileName}
                    onChange={(patch) => patchLesson(index, patch)}
                  />
                </div>
                <input
                  type="number"
                  min="0"
                  value={lesson.duration}
                  onChange={(e) => updateLesson(index, 'duration', e.target.value)}
                  placeholder="Duration (minutes)"
                  className="rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 sm:w-48"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {submitting ? 'Creating course...' : 'Create Course'}
        </button>
      </form>
    </div>
  );
}
