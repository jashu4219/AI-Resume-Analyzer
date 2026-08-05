export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-20" />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Skeleton placeholder used while history loads, to avoid layout shift. */
export function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 shrink-0 rounded-full bg-[var(--field-bg)]" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-2/3 rounded bg-[var(--field-bg)]" />
          <div className="h-3 w-1/3 rounded bg-[var(--field-bg)]" />
          <div className="h-3 w-full rounded bg-[var(--field-bg)]" />
        </div>
      </div>
    </div>
  );
}
