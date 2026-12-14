import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CountUpNumber, ErrorBoundary, ProgressRing } from '../ui/Primitives';

export const MatchScoreRing = React.memo(function MatchScoreRing({
  score,
  size = 140,
  label = 'JD Match',
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  return (
    <ErrorBoundary
      fallback={
        <div className="nb-card p-4 text-center">
          <span className="font-heading text-2xl font-bold text-[#0B211A]">{Math.round(score)}%</span>
        </div>
      }
    >
      <ProgressRing value={score} size={size} label={label} />
    </ErrorBoundary>
  );
});

export const SkillDistributionDonut = React.memo(function SkillDistributionDonut({
  matched,
  partial,
  missing,
}: {
  matched: number;
  partial: number;
  missing: number;
}) {
  const total = Math.max(1, matched + partial + missing);
  const size = 160;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  const matchedLen = (matched / total) * c;
  const partialLen = (partial / total) * c;
  const missingLen = (missing / total) * c;

  const seg1Ref = useRef<SVGCircleElement | null>(null);
  const seg2Ref = useRef<SVGCircleElement | null>(null);
  const seg3Ref = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const anims = [
      seg1Ref.current &&
        gsap.fromTo(
          seg1Ref.current,
          { strokeDasharray: `0 ${c}` },
          { strokeDasharray: `${matchedLen} ${c}`, duration: 1.0, ease: 'power3.out' }
        ),
      seg2Ref.current &&
        gsap.fromTo(
          seg2Ref.current,
          { strokeDasharray: `0 ${c}` },
          { strokeDasharray: `${partialLen} ${c}`, duration: 1.0, delay: 0.12, ease: 'power3.out' }
        ),
      seg3Ref.current &&
        gsap.fromTo(
          seg3Ref.current,
          { strokeDasharray: `0 ${c}` },
          { strokeDasharray: `${missingLen} ${c}`, duration: 1.0, delay: 0.24, ease: 'power3.out' }
        ),
    ];

    return () => {
      anims.forEach((a) => a && a.kill());
    };
  }, [c, matchedLen, partialLen, missingLen]);

  return (
    <ErrorBoundary
      fallback={<p className="text-xs text-[#3A3A3A]">Unable to render skill distribution chart.</p>}
    >
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div
          className="relative inline-flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
        >
          <svg width={size} height={size} className="-rotate-90" aria-label="Skill distribution donut chart">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1E6D2" strokeWidth={stroke} />
            <circle
              ref={seg1Ref}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#0B211A"
              strokeWidth={stroke}
              strokeDasharray={`${matchedLen} ${c}`}
              strokeDashoffset={0}
            />
            <circle
              ref={seg2Ref}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#7C5CFF"
              strokeWidth={stroke}
              strokeDasharray={`${partialLen} ${c}`}
              strokeDashoffset={-matchedLen}
            />
            <circle
              ref={seg3Ref}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#FF7A29"
              strokeWidth={stroke}
              strokeDasharray={`${missingLen} ${c}`}
              strokeDashoffset={-(matchedLen + partialLen)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <CountUpNumber
              value={matched + partial + missing}
              className="font-heading text-2xl font-bold text-[#0B211A]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3A3A3A]">
              JD Skills
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm w-full">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[#0B211A] font-medium">
              <span className="w-3.5 h-3.5 rounded bg-[#0B211A] border border-[#0B211A]" />
              Matched Skills
            </span>
            <span className="font-mono font-bold tabular-nums text-[#0B211A]">{matched}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[#0B211A] font-medium">
              <span className="w-3.5 h-3.5 rounded bg-[#7C5CFF] border border-[#0B211A]" />
              Partial / Adjacent
            </span>
            <span className="font-mono font-bold tabular-nums text-[#0B211A]">{partial}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[#0B211A] font-medium">
              <span className="w-3.5 h-3.5 rounded bg-[#FF7A29] border border-[#0B211A]" />
              Missing Gap
            </span>
            <span className="font-mono font-bold tabular-nums text-[#0B211A]">{missing}</span>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
});

export const CategoryBarChart = React.memo(function CategoryBarChart({
  categories,
}: {
  categories: Array<{ category: string; required: number; matched: number; percent: number }>;
}) {
  if (!categories || categories.length === 0) {
    return (
      <p className="text-sm text-[#3A3A3A]">
        Analyze a job description to inspect your category-by-category coverage.
      </p>
    );
  }

  const barColors = ['#0B211A', '#7C5CFF', '#FF7A29', '#D6FF3F'];

  return (
    <ErrorBoundary
      fallback={<p className="text-xs text-[#3A3A3A]">Unable to render category bars.</p>}
    >
      <div className="space-y-3.5">
        {categories.map((cat, idx) => {
          const fill = barColors[idx % barColors.length];
          return (
            <div key={cat.category} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B211A] truncate pr-2">{cat.category}</span>
                <span className="font-mono font-semibold tabular-nums text-[#3A3A3A] shrink-0">
                  {cat.matched}/{cat.required} ({cat.percent}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#FFF6E9] border-2 border-[#0B211A] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.min(100, Math.max(5, cat.percent))}%`,
                    backgroundColor: fill,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ErrorBoundary>
  );
});
