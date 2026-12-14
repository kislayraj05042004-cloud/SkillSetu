import React, { useEffect, useState } from 'react';
import { animate, motion } from 'motion/react';
import { Flame, Star, Zap } from 'lucide-react';

function AnimatedPercent({ target = 76 }: { target?: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVal(target);
      return;
    }

    const controls = animate(0, target, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setVal(Math.round(latest)),
    });

    return () => controls.stop();
  }, [target]);

  return <span className="tabular-nums">{val}%</span>;
}

function MiniSkillDonut({ percent = 76 }: { percent?: number }) {
  const size = 82;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (percent / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-label={`Skills readiness ${percent}%`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#F1E6D2"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#0B211A"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-heading text-base font-bold text-[#0B211A] tabular-nums">
          <AnimatedPercent target={percent} />
        </span>
      </div>
    </div>
  );
}

export function HeroDashboardCard() {
  return (
    <div className="relative w-full bg-gradient-to-br from-[#FFF6E9] via-[#FAF0DF] to-[#F3E4CA] px-3.5 py-7 sm:px-5 sm:py-8">
      {/* Top-Right Floating Card: Mock Interview 9/10 */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: [0, -5, 0] }}
        transition={{
          opacity: { duration: 0.4, delay: 0.3 },
          y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative sm:absolute sm:top-2.5 sm:right-3 z-20 mb-3 sm:mb-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A]"
      >
        <span className="w-5 h-5 rounded-md bg-[#D6FF3F] border border-[#0B211A] flex items-center justify-center shrink-0">
          <Star className="w-3 h-3 text-[#0B211A] fill-[#0B211A]" />
        </span>
        <span className="text-[11px] font-bold text-[#0B211A] whitespace-nowrap">
          Mock Interview: <span className="font-mono">9/10</span>
        </span>
      </motion.div>

      {/* Main Live Placement Dashboard Mockup Card */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ y: -12 }}
        className="relative z-10 rounded-[24px] bg-white border-2 border-[#0B211A] shadow-[8px_8px_0px_#0B211A] hover:shadow-[12px_12px_0px_#0B211A] transition-shadow duration-200 overflow-hidden"
      >
        {/* Top Browser / App Bar */}
        <div className="px-4 py-2.5 bg-[#FFF6E9] border-b-2 border-[#0B211A] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-[#0B211A]/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-[#0B211A]/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-[#0B211A]/40" />
          </div>

          <span className="font-mono text-[11px] font-semibold text-[#5A5A4A] truncate">
            skillsetu.app/dashboard
          </span>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D6FF3F] border border-[#0B211A] text-[10px] font-bold text-[#0B211A] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0B211A]" />
            LIVE
          </span>
        </div>

        {/* Inside Card Layout: Left (60%) + Right (40%), stacks vertically on mobile */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-stretch">
          {/* Left Side (60%) */}
          <div className="sm:w-[60%] flex flex-col justify-between gap-3.5 min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A4A]">
                SKILL MATCH FOR FLIPKART SDE-1
              </p>

              <div className="mt-1.5 flex items-center gap-2.5 flex-wrap">
                <span className="font-heading text-3xl sm:text-4xl font-bold text-[#0B211A] leading-none">
                  <AnimatedPercent target={76} />
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#D6FF3F] border-2 border-[#0B211A] text-[11px] font-bold text-[#0B211A]">
                  Ready
                </span>
              </div>
            </div>

            {/* Animated Progress Bar (transform scaleX only for 60fps) */}
            <div className="space-y-1.5">
              <div className="h-3 w-full rounded-full bg-[#FFF6E9] border-2 border-[#0B211A] overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 0.76 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#D6FF3F] to-[#FF7A29]"
                />
              </div>
            </div>

            {/* 3 Skill Pills Row */}
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E4FBE3] border border-[#0B211A] text-[10px] font-bold text-[#0B211A]">
                React ✓ Matched
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E4FBE3] border border-[#0B211A] text-[10px] font-bold text-[#0B211A]">
                Python ✓ Matched
              </span>
              <motion.span
                animate={{ opacity: [1, 0.72, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFE4DC] border border-[#0B211A] text-[10px] font-bold text-[#9A2E14]"
              >
                System Design ! Missing
              </motion.span>
            </div>
          </div>

          {/* Right Side (40%) */}
          <div className="sm:w-[40%] pt-3 sm:pt-0 sm:pl-4 border-t-2 sm:border-t-0 sm:border-l-2 border-[#0B211A]/15 flex sm:flex-col items-center justify-between sm:justify-center gap-3">
            <MiniSkillDonut percent={76} />

            <div className="space-y-1.5 w-full max-w-[160px]">
              <div className="flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF6E9] border border-[#0B211A] text-[11px] font-bold text-[#0B211A]">
                <span className="inline-flex items-center gap-1 truncate">
                  <Flame className="w-3 h-3 text-[#FF7A29] shrink-0" />
                  Streak:
                </span>
                <span className="font-mono shrink-0">12 Days 🔥</span>
              </div>
              <div className="flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF6E9] border border-[#0B211A] text-[11px] font-bold text-[#0B211A]">
                <span className="inline-flex items-center gap-1 truncate">
                  <Zap className="w-3 h-3 text-[#0B211A] shrink-0" />
                  XP:
                </span>
                <span className="font-mono shrink-0">2,450</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Dark Green Strip (#0B211A) */}
        <div className="px-4 py-3 bg-[#0B211A] text-[#FFF6E9] border-t-2 border-[#0B211A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#D6FF3F]">
              LIVE MENTOR INSIGHT
            </span>
            <p className="text-xs font-medium text-[#FFF6E9] leading-snug mt-0.5">
              Hey Kislay, you&apos;re just 3 skills away from Flipkart SDE role!
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#D6FF3F] text-[#0B211A] border border-[#FFF6E9] font-mono text-xs font-bold tabular-nums shrink-0">
            76%
          </span>
        </div>
      </motion.div>

      {/* Bottom-Left Floating Card: Offer ₹12 LPA - Flipkart */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: [0, 5, 0] }}
        transition={{
          opacity: { duration: 0.4, delay: 0.4 },
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative sm:absolute sm:bottom-2.5 sm:left-3 z-20 mt-3 sm:mt-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A]"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] border border-[#0B211A] shrink-0" />
        <span className="text-[11px] font-bold text-[#0B211A] whitespace-nowrap">
          Offer: ₹12 LPA - Flipkart
        </span>
      </motion.div>
    </div>
  );
}

export function Hero3DCanvasFallback() {
  return <HeroDashboardCard />;
}

export default function Hero3DScene() {
  return <HeroDashboardCard />;
}
