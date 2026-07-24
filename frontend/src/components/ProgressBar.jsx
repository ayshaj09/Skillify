export default function ProgressBar({ percentage, className = '' }) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full border-2 border-neutral-900 bg-white">
        <div
          className="h-full rounded-full bg-amber-400 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-10 shrink-0 text-right text-xs font-bold text-neutral-700">
        {clamped}% {clamped === 100 ? '🎉' : ''}
      </span>
    </div>
  );
}
