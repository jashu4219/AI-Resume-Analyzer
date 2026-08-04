/**
 * Skill coverage chart.
 *
 * A stacked proportional bar answers the one question a candidate actually has
 * — "how much of this job do I already cover?" — faster than two bare lists.
 * Pure CSS widths, so it stays crisp at any size and costs no chart library.
 */
export function SkillCoverage({ matched = [], missing = [] }) {
  const total = matched.length + missing.length;

  if (total === 0) return null;

  const matchedPct = Math.round((matched.length / total) * 100);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h4 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
          Skill Coverage
        </h4>
        <span className="text-sm font-medium text-slate-400">
          <span className="text-emerald-400">{matched.length}</span> of {total} required skills
        </span>
      </div>

      <div
        className="flex h-3 w-full overflow-hidden rounded-full bg-white/5"
        role="img"
        aria-label={`${matchedPct}% of required skills are covered by this resume`}
      >
        <div
          className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-[width] duration-1000 ease-out"
          style={{ width: `${matchedPct}%` }}
        />
        <div className="h-full flex-1 bg-rose-500/40" />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Covered ({matchedPct}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-400/60" />
          Missing ({100 - matchedPct}%)
        </span>
      </div>
    </div>
  );
}
