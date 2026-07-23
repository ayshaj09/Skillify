import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createCourse } from '../api/courses';
import { CATEGORIES, getCategoryMeta } from '../utils/courseVisuals';

const emptyLesson = { title: '', youtubeUrl: '', pdfUrl: '', duration: '' };
const emptyForm = { title: '', description: '', category: 'General', lessons: [{ ...emptyLesson }] };

export default function CreateCourseDrawer({ open, onClose, onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setForm(emptyForm);
    setError('');
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const updateLesson = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l, i) => (i === index ? { ...l, [field]: value } : l)),
    }));
  };

  const addLesson = () =>
    setForm((prev) => ({ ...prev, lessons: [...prev.lessons, { ...emptyLesson }] }));

  const removeLesson = (index) =>
    setForm((prev) => ({ ...prev, lessons: prev.lessons.filter((_, i) => i !== index) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        lessons: form.lessons.map((l) => ({
          title: l.title,
          youtubeUrl: l.youtubeUrl,
          pdfUrl: l.pdfUrl,
          duration: Number(l.duration) || 0,
        })),
      };
      const course = await createCourse(payload);
      onCreated(course);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleClose} />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">New Course ✨</h2>
          <button
            onClick={handleClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 space-y-6 px-6 py-5">
            {error && (
              <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Course Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="e.g. React for Beginners"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="What will students learn in this course?"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map(({ value, emoji, icon: Icon }) => {
                  const { colors } = getCategoryMeta(value);
                  const isSelected = form.category === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, category: value }))}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-xs font-semibold transition ${
                        isSelected
                          ? colors.picker
                          : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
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

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Lessons 🎬</h3>
                <button
                  type="button"
                  onClick={addLesson}
                  className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
                >
                  <Plus className="h-4 w-4" />
                  Add Lesson
                </button>
              </div>

              {form.lessons.map((lesson, index) => (
                <div key={index} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Lesson {index + 1}</span>
                    {form.lessons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLesson(index)}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={lesson.title}
                      onChange={(e) => updateLesson(index, 'title', e.target.value)}
                      placeholder="Lesson title"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:col-span-2"
                    />
                    <input
                      required
                      value={lesson.youtubeUrl}
                      onChange={(e) => updateLesson(index, 'youtubeUrl', e.target.value)}
                      placeholder="YouTube URL"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:col-span-2"
                    />
                    <input
                      value={lesson.pdfUrl}
                      onChange={(e) => updateLesson(index, 'pdfUrl', e.target.value)}
                      placeholder="PDF URL (optional)"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                    <input
                      type="number"
                      min="0"
                      value={lesson.duration}
                      onChange={(e) => updateLesson(index, 'duration', e.target.value)}
                      placeholder="Duration (min)"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 px-6 py-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? 'Creating course...' : 'Create Course'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
