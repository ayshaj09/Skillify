export default function ProgressBar({ percentage, className = '' }) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-10 shrink-0 text-right text-xs font-medium text-slate-500">
        {clamped}%
      </span>
    </div>
  );
}
