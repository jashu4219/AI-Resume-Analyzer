import { formatRelativeTime, prettifyFileName, scoreTone } from '../lib/format.js';
import { ScoreRing } from './ScoreRing.jsx';
import { TrashIcon } from './icons.jsx';

/**
 * One saved analysis in the dashboard grid.
 *
 * The whole card is a button (opens the detail modal) with the delete control
 * as a sibling rather than a nested button — nesting interactive elements
 * breaks keyboard navigation and is invalid HTML.
 */
export function AnalysisCard({ analysis, onOpen, onDelete }) {
  const tone = scoreTone(analysis.atsScore);
  const missingCount = analysis.missingSkills?.length ?? 0;

  return (
    <div className="glass glass-hover group animate-fade-up relative rounded-2xl">
      <button
        type="button"
        onClick={() => onOpen(analysis)}
        className="flex w-full items-start gap-4 rounded-2xl p-5 text-left"
      >
        <ScoreRing score={analysis.atsScore} size={64} strokeWidth={6} showLabel={false} />

        <div className="min-w-0 flex-1">
          <h3 className="truncate pr-8 font-semibold text-white transition group-hover:text-brand-300">
            {prettifyFileName(analysis.resumeName)}
          </h3>

          <p className="mt-0.5 truncate text-sm text-slate-400">
            {analysis.jobTitle || 'Untitled role'}
          </p>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
            {analysis.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full border px-2 py-0.5 font-medium ${tone.bg} ${tone.border} ${tone.text}`}>
              {tone.label}
            </span>
            {missingCount > 0 && (
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-slate-400">
                {missingCount} skill{missingCount === 1 ? '' : 's'} missing
              </span>
            )}
            <span className="ml-auto text-slate-500">{formatRelativeTime(analysis.createdAt)}</span>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onDelete(analysis)}
        aria-label={`Delete analysis for ${prettifyFileName(analysis.resumeName)}`}
        className="absolute top-4 right-4 rounded-lg p-2 text-slate-500 opacity-0 transition hover:bg-rose-500/15 hover:text-rose-400 focus-visible:opacity-100 group-hover:opacity-100"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
