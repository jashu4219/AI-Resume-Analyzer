import { useEffect, useState } from 'react';

import { scoreTone } from '../lib/format.js';

/**
 * Animated circular ATS score.
 *
 * The value animates from 0 on mount via stroke-dashoffset, which the browser
 * composites on the GPU — no layout thrash, no animation library.
 */
export function ScoreRing({ score = 0, size = 132, strokeWidth = 10, showLabel = true }) {
  const [progress, setProgress] = useState(0);
  const tone = scoreTone(score);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    // Defer one frame so the transition has a 0 -> score delta to animate.
    const frame = requestAnimationFrame(() => setProgress(score));
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`ATS score ${score} out of 100 — ${tone.label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="stroke-white/10"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={tone.stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-semibold tabular-nums ${tone.text}`} style={{ fontSize: size * 0.26 }}>
          {score}
        </span>
        {showLabel && (
          <span className="text-[10px] font-medium tracking-widest text-slate-500 uppercase">
            ATS Score
          </span>
        )}
      </div>
    </div>
  );
}
