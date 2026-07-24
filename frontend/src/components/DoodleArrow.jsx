export default function DoodleArrow({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 140"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 10C6 10 4 60 40 78C76 96 120 60 100 42C80 24 60 48 78 70C100 98 150 108 190 84"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M164 72L192 85L172 108"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
