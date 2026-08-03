import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

const emptyQuestion = () => ({ question: '', options: ['', ''], correctOptionIndex: 0 });

export default function LessonQuizField({ quiz, onChange }) {
  const questions = quiz || [];

  const addQuestion = () => onChange([...questions, emptyQuestion()]);

  const removeQuestion = (qIndex) => onChange(questions.filter((_, i) => i !== qIndex));

  const updateQuestion = (qIndex, field, value) =>
    onChange(questions.map((q, i) => (i === qIndex ? { ...q, [field]: value } : q)));

  const updateOption = (qIndex, optIndex, value) =>
    onChange(
      questions.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.map((o, oi) => (oi === optIndex ? value : o)) } : q
      )
    );

  const addOption = (qIndex) =>
    onChange(
      questions.map((q, i) =>
        i === qIndex && q.options.length < 4 ? { ...q, options: [...q.options, ''] } : q
      )
    );

  const removeOption = (qIndex, optIndex) =>
    onChange(
      questions.map((q, i) => {
        if (i !== qIndex || q.options.length <= 2) return q;
        const options = q.options.filter((_, oi) => oi !== optIndex);
        let { correctOptionIndex } = q;
        if (optIndex === correctOptionIndex) correctOptionIndex = 0;
        else if (optIndex < correctOptionIndex) correctOptionIndex -= 1;
        return { ...q, options, correctOptionIndex };
      })
    );

  return (
    <div className="space-y-2 rounded-lg border-2 border-dashed border-neutral-300 bg-white p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-neutral-600">Quiz (optional) 📝</span>
        <button
          type="button"
          onClick={addQuestion}
          className="flex items-center gap-1 text-xs font-bold text-neutral-900 hover:underline"
        >
          <Plus className="h-3.5 w-3.5" /> Add Question
        </button>
      </div>

      {questions.map((q, qIndex) => (
        <div key={qIndex} className="space-y-1.5 rounded-lg border-2 border-neutral-900 bg-neutral-50 p-2.5">
          <div className="flex items-center gap-2">
            <input
              required
              value={q.question}
              onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
              placeholder={`Question ${qIndex + 1}`}
              className="flex-1 rounded-lg border-2 border-neutral-900 bg-white px-2.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="button"
              onClick={() => removeQuestion(qIndex)}
              className="shrink-0 text-orange-500 hover:text-orange-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {q.options.map((opt, optIndex) => (
              <div key={optIndex} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateQuestion(qIndex, 'correctOptionIndex', optIndex)}
                  title="Mark as correct answer"
                  className="shrink-0"
                >
                  {q.correctOptionIndex === optIndex ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Circle className="h-4 w-4 text-neutral-300" />
                  )}
                </button>
                <input
                  required
                  value={opt}
                  onChange={(e) => updateOption(qIndex, optIndex, e.target.value)}
                  placeholder={`Option ${optIndex + 1}`}
                  className="flex-1 rounded-lg border-2 border-neutral-900 bg-white px-2.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                {q.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(qIndex, optIndex)}
                    className="shrink-0 text-neutral-400 hover:text-orange-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
            {q.options.length < 4 && (
              <button
                type="button"
                onClick={() => addOption(qIndex)}
                className="text-[11px] font-bold text-neutral-500 hover:text-neutral-900"
              >
                + Add option
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
