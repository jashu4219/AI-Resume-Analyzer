import { useEffect, useRef, useState } from 'react';

import { useInView } from '../hooks/useInView.js';
import { ScoreRing } from './ScoreRing.jsx';
import { CheckIcon, FileTextIcon, SearchIcon, UploadIcon } from './icons.jsx';

/**
 * Auto-playing "how it works" demo.
 *
 * Three phases loop on a timer: a resume drops in, a scan line sweeps it while
 * skills light up, then an ATS score ring fills. The step captions on the right
 * stay in sync with the phase, so the animation and the explanation read as one
 * thing rather than two.
 *
 * The loop only runs while the demo is on screen (useInView) — no point burning
 * timers and repaints on a section nobody is looking at — and collapses to the
 * finished frame when the user prefers reduced motion.
 */
const PHASES = [
  {
    key: 'upload',
    icon: UploadIcon,
    title: 'Upload your resume',
    body: 'Drop in any text-based PDF. It is parsed the moment it lands — nothing to configure.',
  },
  {
    key: 'scan',
    icon: SearchIcon,
    title: 'We scan it like an ATS',
    body: 'Skills, keywords and structure are pulled out the same way applicant tracking software reads you.',
  },
  {
    key: 'score',
    icon: CheckIcon,
    title: 'Get your score and fixes',
    body: 'A 0–100 match score, the skills you are missing, and line-level rewrites — in seconds.',
  },
];

const SKILLS = ['React', 'TypeScript', 'Node.js', 'CI/CD', 'GraphQL', 'AWS'];
const PHASE_MS = 2600;

export function ResumeScanDemo() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  const [phase, setPhase] = useState(0);
  const [cycle, setCycle] = useState(0);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (!inView || reducedMotion.current) {
      // Reduced motion: rest on the final "scored" frame.
      if (reducedMotion.current) setPhase(2);
      return undefined;
    }

    const timer = setInterval(() => {
      setPhase((current) => {
        const next = (current + 1) % PHASES.length;
        if (next === 0) setCycle((c) => c + 1); // remount the ring each loop
        return next;
      });
    }, PHASE_MS);

    return () => clearInterval(timer);
  }, [inView]);

  const scanning = phase === 1;
  const scored = phase === 2;

  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-2">
      {/* ---- Visual stage ---------------------------------------------- */}
      <div className="glass relative mx-auto flex aspect-[4/3] w-full max-w-md items-center justify-center overflow-hidden rounded-3xl p-8">
        {/* soft brand glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(24rem 16rem at 50% 0%, rgb(37 99 235 / 0.18), transparent 70%)',
          }}
        />

        {/* Mock resume document — drops into the stage on each upload phase.
            Keying by cycle remounts it every loop so the drop-in replays. */}
        <div
          key={`doc-${cycle}`}
          className={`relative w-52 rounded-xl border border-line bg-[var(--field-bg)] p-4 shadow-xl ${
            phase === 0 ? 'animate-drop-in' : ''
          }`}
        >
          {/* header row */}
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600/20 text-brand-400">
              <FileTextIcon className="h-4 w-4" />
            </span>
            <div className="flex-1 space-y-1.5">
              <div className="h-2 w-4/5 rounded bg-ink/25" />
              <div className="h-1.5 w-3/5 rounded bg-ink/15" />
            </div>
          </div>

          {/* body lines */}
          <div className="mt-4 space-y-2">
            {[95, 80, 88, 60].map((w, i) => (
              <div key={i} className="h-1.5 rounded bg-ink/10" style={{ width: `${w}%` }} />
            ))}
          </div>

          {/* skill chips light up during the scan + score phases */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {SKILLS.map((skill, i) => (
              <span
                key={skill}
                className={`rounded-md px-1.5 py-0.5 text-[9px] font-medium transition-all duration-500 ${
                  scanning || scored
                    ? 'border border-brand-500/30 bg-brand-500/15 text-brand-300'
                    : 'border border-line bg-transparent text-faint'
                }`}
                style={{ transitionDelay: scanning ? `${i * 120}ms` : '0ms' }}
              >
                {skill}
              </span>
            ))}
          </div>

          {/* scan line */}
          {scanning && (
            <span
              aria-hidden="true"
              className="animate-scan-line pointer-events-none absolute inset-x-3 h-8 rounded-full"
              style={{
                background:
                  'linear-gradient(to bottom, transparent, color-mix(in srgb, var(--color-brand-500) 35%, transparent), transparent)',
                boxShadow: '0 0 18px 2px color-mix(in srgb, var(--color-brand-500) 45%, transparent)',
              }}
            />
          )}
        </div>

        {/* Upload cue — a bouncing badge over the stage during the upload phase */}
        {phase === 0 && (
          <div className="animate-fade-in pointer-events-none absolute inset-x-0 top-6 flex justify-center">
            <span className="flex animate-bounce items-center gap-2 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-600/40">
              <UploadIcon className="h-4 w-4" />
              Uploading…
            </span>
          </div>
        )}

        {/* Score ring overlays on the final phase */}
        {scored && (
          <div className="animate-scale-in absolute inset-0 flex flex-col items-center justify-center bg-page/85 backdrop-blur-sm">
            <ScoreRing key={cycle} score={92} size={132} />
            <span className="mt-3 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
              Strong match
            </span>
          </div>
        )}
      </div>

      {/* ---- Step captions --------------------------------------------- */}
      <ol className="space-y-3">
        {PHASES.map((item, i) => {
          const active = i === phase;
          return (
            <li
              key={item.key}
              className={`glass rounded-2xl p-5 transition-all duration-500 ${
                active
                  ? 'border-brand-500/40 opacity-100'
                  : 'opacity-55 hover:opacity-80'
              }`}
              style={active ? { boxShadow: 'var(--glass-shadow)' } : undefined}
            >
              <div className="flex items-start gap-4">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors duration-500 ${
                    active
                      ? 'border-brand-500/40 bg-brand-600/20 text-brand-300'
                      : 'border-line bg-[var(--field-bg)] text-faint'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs font-semibold ${active ? 'text-brand-400' : 'text-faint'}`}
                    >
                      0{i + 1}
                    </span>
                    <h3 className="font-semibold text-ink">{item.title}</h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
