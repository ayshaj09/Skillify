import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { createCourse } from '../../api/courses';
import { CATEGORIES, getCategoryMeta } from '../../utils/courseVisuals';

const emptyLesson = { title: '', youtubeUrl: '', pdfUrl: '', duration: '' };

export default function CreateCourse() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [lessons, setLessons] = useState([{ ...emptyLesson }]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateLesson = (index, field, value) => {
    setLessons((prev) =>
      prev.map((lesson, i) => (i === index ? { ...lesson, [field]: value } : lesson))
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
        lessons: lessons.map((l) => ({
          title: l.title,
          youtubeUrl: l.youtubeUrl,
          pdfUrl: l.pdfUrl,
          duration: Number(l.duration) || 0,
        })),
      };
      const course = await createCourse(payload);
      navigate(`/admin/courses/${course._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">
        &larr; Back to courses
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Create a Course ✨</h1>

      {error && (
        <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Course Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="e.g. React for Beginners"
            />
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="What will students learn in this course?"
            />
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {CATEGORIES.map(({ value, emoji, icon: Icon }) => {
                const { colors } = getCategoryMeta(value);
                const isSelected = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-xs font-semibold transition ${
                      isSelected ? colors.picker : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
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
            <h2 className="text-sm font-semibold text-slate-900">Lessons 🎬</h2>
            <button
              type="button"
              onClick={addLesson}
              className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
            >
              <Plus className="h-4 w-4" />
              Add Lesson
            </button>
          </div>

          {lessons.map((lesson, index) => (
            <div key={index} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Lesson {index + 1}</span>
                {lessons.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLesson(index)}
                    className="text-rose-500 hover:text-rose-700"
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
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:col-span-2"
                />
                <input
                  required
                  value={lesson.youtubeUrl}
                  onChange={(e) => updateLesson(index, 'youtubeUrl', e.target.value)}
                  placeholder="YouTube URL (https://youtube.com/watch?v=...)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:col-span-2"
                />
                <input
                  value={lesson.pdfUrl}
                  onChange={(e) => updateLesson(index, 'pdfUrl', e.target.value)}
                  placeholder="PDF resource URL (optional)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <input
                  type="number"
                  min="0"
                  value={lesson.duration}
                  onChange={(e) => updateLesson(index, 'duration', e.target.value)}
                  placeholder="Duration (minutes)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Creating course...' : 'Create Course'}
        </button>
      </form>
    </div>
  );
}
