import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createCourse, updateCourse } from '../api/courses';
import { CATEGORIES, getCategoryMeta } from '../utils/courseVisuals';
import LessonPdfField from './LessonPdfField';
import LessonQuizField from './LessonQuizField';
import ThumbnailUploadField from './ThumbnailUploadField';

const emptyLesson = { title: '', youtubeUrl: '', pdfUrl: '', pdfKey: '', pdfFileName: '', duration: '', quiz: [] };
const emptyForm = {
  title: '',
  description: '',
  category: 'General',
  thumbnailKey: '',
  thumbnailUrl: '',
  lessons: [{ ...emptyLesson }],
};

function buildFormFromCourse(course) {
  if (!course) return emptyForm;
  return {
    title: course.title,
    description: course.description,
    category: course.category || 'General',
    thumbnailKey: course.thumbnailKey || '',
    thumbnailUrl: course.thumbnailUrl || '',
    lessons: course.lessons.map((l) => ({
      // Preserved so a plain edit doesn't reassign lesson ids — that would
      // orphan every student's already-completed-lesson references.
      _id: l._id,
      title: l.title,
      youtubeUrl: l.youtubeUrl || '',
      pdfUrl: l.pdfKey ? '' : l.pdfUrl || '',
      pdfKey: l.pdfKey || '',
      pdfFileName: '',
      duration: String(l.duration ?? ''),
      quiz: (l.quiz || []).map((q) => ({
        question: q.question,
        options: [...q.options],
        correctOptionIndex: q.correctOptionIndex,
      })),
    })),
  };
}

export default function CourseDrawer({ open, onClose, onSaved, course }) {
  const isEditing = Boolean(course);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildFormFromCourse(course));
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, course]);

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const updateLesson = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l, i) => (i === index ? { ...l, [field]: value } : l)),
    }));
  };

  const patchLesson = (index, patch) => {
    setForm((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l, i) => (i === index ? { ...l, ...patch } : l)),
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
        thumbnailKey: form.thumbnailKey,
        lessons: form.lessons.map((l) => ({
          ...(l._id ? { _id: l._id } : {}),
          title: l.title,
          youtubeUrl: l.youtubeUrl,
          pdfUrl: l.pdfUrl,
          pdfKey: l.pdfKey,
          duration: Number(l.duration) || 0,
          quiz: l.quiz,
        })),
      };
      const result = isEditing ? await updateCourse(course._id, payload) : await createCourse(payload);
      onSaved(result, isEditing);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditing ? 'save' : 'create'} course.`);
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
      <div className="absolute inset-0 bg-neutral-900/40" onClick={handleClose} />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-lg flex-col border-l-2 border-neutral-900 bg-white transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b-2 border-neutral-900 px-6 py-4">
          <h2 className="text-lg font-bold text-neutral-900">
            {isEditing ? 'Edit Course ✏️' : 'New Course ✨'}
          </h2>
          <button
            onClick={handleClose}
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 space-y-6 px-6 py-5">
            {error && (
              <div className="rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-semibold text-neutral-700">Course Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="e.g. React for Beginners"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-neutral-700">Description</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border-2 border-neutral-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="What will students learn in this course?"
              />
            </div>

            <ThumbnailUploadField
              thumbnailUrl={form.thumbnailUrl}
              onChange={(patch) => setForm((p) => ({ ...p, ...patch }))}
            />

            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-700">Category</label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map(({ value, emoji, icon: Icon }) => {
                  const { colors } = getCategoryMeta(value);
                  const isSelected = form.category === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, category: value }))}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-xs font-bold transition ${
                        isSelected
                          ? colors.picker
                          : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-400'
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
                <h3 className="text-sm font-bold text-neutral-900">Lessons 🎬</h3>
                <button
                  type="button"
                  onClick={addLesson}
                  className="flex items-center gap-1.5 rounded-full border-2 border-neutral-900 px-3 py-1.5 text-sm font-bold text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add Lesson
                </button>
              </div>

              {form.lessons.map((lesson, index) => (
                <div key={index} className="rounded-xl border-2 border-neutral-900 bg-neutral-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-500">Lesson {index + 1}</span>
                    {form.lessons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLesson(index)}
                        className="text-orange-500 hover:text-orange-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-2">
                    <input
                      required
                      value={lesson.title}
                      onChange={(e) => updateLesson(index, 'title', e.target.value)}
                      placeholder="Lesson title"
                      className="w-full rounded-lg border-2 border-neutral-900 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <input
                      required
                      value={lesson.youtubeUrl}
                      onChange={(e) => updateLesson(index, 'youtubeUrl', e.target.value)}
                      placeholder="YouTube URL"
                      className="w-full rounded-lg border-2 border-neutral-900 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <LessonPdfField
                      pdfKey={lesson.pdfKey}
                      pdfUrl={lesson.pdfUrl}
                      pdfFileName={lesson.pdfFileName}
                      onChange={(patch) => patchLesson(index, patch)}
                    />
                    <input
                      type="number"
                      min="0"
                      value={lesson.duration}
                      onChange={(e) => updateLesson(index, 'duration', e.target.value)}
                      placeholder="Duration (min)"
                      className="w-full rounded-lg border-2 border-neutral-900 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 sm:w-40"
                    />
                    <LessonQuizField
                      quiz={lesson.quiz}
                      onChange={(quiz) => patchLesson(index, { quiz })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t-2 border-neutral-900 px-6 py-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting
                ? isEditing
                  ? 'Saving changes...'
                  : 'Creating course...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Course'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
