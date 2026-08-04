import { scoreTone } from '../lib/format.js';
import { ScoreRing } from './ScoreRing.jsx';
import { SkillCoverage } from './SkillCoverage.jsx';
import { AlertIcon, CheckIcon, TrendingUpIcon, ZapIcon } from './icons.jsx';

/**
 * The full analysis view.
 *
 * Shared verbatim between the Analyzer results panel and the Dashboard detail
 * modal. One component means the two surfaces can never drift apart, and any
 * future field (cover-letter draft, rewrite suggestions) lands in both at once.
 */
export function AnalysisResult({ analysis }) {
  if (!analysis) return null;

  const tone = scoreTone(analysis.atsScore);
  const matched = analysis.matchedSkills ?? [];
  const missing = analysis.missingSkills ?? [];

  return (
    <div className="space-y-6">
      {/* Verdict */}
      <div className="glass flex flex-col items-center gap-6 rounded-2xl p-6 sm:flex-row sm:items-start">
        <ScoreRing score={analysis.atsScore} />

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tone.bg} ${tone.border} ${tone.text}`}
          >
            {tone.label}
          </span>
          <p className="mt-3 leading-relaxed text-slate-300">
            {analysis.summary || 'No summary was returned for this analysis.'}
          </p>
        </div>
      </div>

      <SkillCoverage matched={matched} missing={missing} />

      {/* Skills */}
      <div className="grid gap-5 md:grid-cols-2">
        <SkillPanel
          title="Matched Skills"
          icon={CheckIcon}
          accent="text-emerald-400"
          items={matched}
          pillClass="border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
          emptyText="No direct skill matches were found."
        />
        <SkillPanel
          title="Missing Skills"
          icon={AlertIcon}
          accent="text-rose-400"
          items={missing}
          pillClass="border-rose-500/25 bg-rose-500/10 text-rose-300"
          emptyText="Nothing missing — this resume covers the listed requirements."
        />
      </div>

      {/* Narrative insights */}
      <InsightPanel
        title="Strengths"
        icon={ZapIcon}
        accent="text-brand-400"
        markerClass="bg-brand-400"
        items={analysis.strengths}
      />
      <InsightPanel
        title="Recommended Improvements"
        icon={TrendingUpIcon}
        accent="text-amber-400"
        markerClass="bg-amber-400"
        items={analysis.improvements}
      />
    </div>
  );
}

function SkillPanel({ title, icon: IconComponent, accent, items = [], pillClass, emptyText }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-300 uppercase">
        <IconComponent className={`h-4 w-4 ${accent}`} />
        {title}
        <span className="ml-auto text-xs font-normal text-slate-500">{items.length}</span>
      </h4>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {items.map((skill) => (
            <li
              key={skill}
              className={`rounded-lg border px-2.5 py-1 text-sm font-medium ${pillClass}`}
            >
              {skill}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function InsightPanel({ title, icon: IconComponent, accent, markerClass, items = [] }) {
  if (items.length === 0) return null;

  return (
    <div className="glass rounded-2xl p-5">
      <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-300 uppercase">
        <IconComponent className={`h-4 w-4 ${accent}`} />
        {title}
      </h4>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 text-sm leading-relaxed text-slate-300">
            <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${markerClass}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
