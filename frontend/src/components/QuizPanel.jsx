import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function QuizPanel({ quiz, existingResult, onSubmit }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState(() => Array(quiz.length).fill(null));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const allAnswered = answers.every((a) => a !== null);

  const selectAnswer = (qIndex, optIndex) =>
    setAnswers((prev) => prev.map((a, i) => (i === qIndex ? optIndex : a)));

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const data = await onSubmit(answers);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setAnswers(Array(quiz.length).fill(null));
    setError('');
  };

  const displayResult = result || (!open ? existingResult : null);

  if (!open && !result) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 flex w-fit items-center gap-2 rounded-full border-2 border-neutral-900 bg-indigo-100 px-4 py-2 text-sm font-bold text-indigo-900 transition hover:-translate-y-0.5"
      >
        📝 {displayResult ? `Quiz score: ${displayResult.score}% — Retake` : `Take Quiz (${quiz.length} questions)`}
      </button>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border-2 border-neutral-900 bg-white p-5 shadow-[4px_4px_0_0_#14110F]">
      <h3 className="text-base font-bold text-neutral-900">Quiz 📝</h3>

      {error && (
        <div className="mt-3 rounded-xl border-2 border-neutral-900 bg-orange-100 px-3 py-2 text-sm font-medium text-orange-900">
          {error}
        </div>
      )}

      {result ? (
        <div className="mt-4 space-y-4">
          <p className="text-lg font-bold text-neutral-900">
            Score: {result.score}% ({result.correctCount}/{result.totalQuestions} correct)
          </p>
          <div className="space-y-3">
            {quiz.map((q, qIndex) => {
              const r = result.results[qIndex];
              return (
                <div key={qIndex} className="rounded-xl border-2 border-neutral-900 bg-neutral-50 p-3">
                  <p className="flex items-start gap-1.5 text-sm font-semibold text-neutral-900">
                    {r.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    )}
                    {q.question}
                  </p>
                  <p className="mt-1 ml-6 text-xs text-neutral-500">
                    Correct answer: {q.options[r.correctOptionIndex]}
                  </p>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleRetake}
            className="rounded-full border-2 border-neutral-900 px-4 py-2 text-sm font-bold text-neutral-900 transition hover:bg-neutral-100"
          >
            Retake Quiz
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {quiz.map((q, qIndex) => (
            <div key={qIndex}>
              <p className="mb-2 text-sm font-semibold text-neutral-700">
                {qIndex + 1}. {q.question}
              </p>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt, optIndex) => {
                  const selected = answers[qIndex] === optIndex;
                  return (
                    <button
                      key={optIndex}
                      type="button"
                      onClick={() => selectAnswer(qIndex, optIndex)}
                      className={`rounded-full border-2 border-neutral-900 px-3.5 py-1.5 text-sm font-bold transition ${
                        selected ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      )}
    </div>
  );
}
