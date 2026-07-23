export default function ProgressBar({ percentage, className = '' }) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-10 shrink-0 text-right text-xs font-semibold text-slate-500">
        {clamped}% {clamped === 100 ? '🎉' : ''}
      </span>
    </div>
  );
}
