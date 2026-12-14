import React, { Component, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, useInView } from 'motion/react';

/* -------------------------------------------------------------------------- */
/* ErrorBoundary                                                              */
/* -------------------------------------------------------------------------- */
interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    /* Gracefully degrade to fallback UI without crashing host view */
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */
export type ButtonVariant = 'primary' | 'lime' | 'orange' | 'outline' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.memo(function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantCls: Record<ButtonVariant, string> = {
    primary:
      'bg-[#0B211A] text-[#D6FF3F] border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] hover:bg-[#13352A]',
    lime:
      'bg-[#D6FF3F] text-[#0B211A] border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] hover:brightness-95',
    orange:
      'bg-[#FF7A29] text-[#0B211A] border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] hover:brightness-95',
    outline:
      'bg-white text-[#0B211A] border-2 border-[#0B211A] shadow-[4px_4px_0px_#0B211A] hover:bg-[#FFF6E9]',
    ghost:
      'bg-transparent text-[#0B211A] border-2 border-transparent hover:border-[#0B211A] hover:bg-white',
  };

  const sizeCls: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'px-3.5 py-2 text-xs rounded-xl',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3.5 text-sm sm:text-base rounded-2xl',
  };

  return (
    <button
      className={`nb-btn inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${variantCls[variant]} ${sizeCls[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */
export type CardTone = 'white' | 'forest' | 'lime' | 'sand';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  lift?: boolean;
}

export const Card = React.memo(function Card({
  tone = 'white',
  lift = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  const toneCls: Record<CardTone, string> = {
    white: 'bg-white text-[#0B211A]',
    forest: 'bg-[#0B211A] text-[#FFF6E9]',
    lime: 'bg-[#D6FF3F] text-[#0B211A]',
    sand: 'bg-[#FFF6E9] text-[#0B211A]',
  };

  return (
    <div
      className={`${lift ? 'nb-card-lift' : 'nb-card'} ${toneCls[tone]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/* Badge                                                                      */
/* -------------------------------------------------------------------------- */
export type BadgeTone = 'lime' | 'orange' | 'forest' | 'sand' | 'violet';

export const Badge = React.memo(function Badge({
  tone = 'lime',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const toneCls: Record<BadgeTone, string> = {
    lime: 'bg-[#D6FF3F] text-[#0B211A] border-[#0B211A]',
    orange: 'bg-[#FF7A29] text-[#0B211A] border-[#0B211A]',
    forest: 'bg-[#0B211A] text-[#D6FF3F] border-[#0B211A]',
    sand: 'bg-[#FFF6E9] text-[#0B211A] border-[#0B211A]',
    violet: 'bg-[#7C5CFF] text-white border-[#0B211A]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border-2 text-xs font-bold tracking-tight whitespace-nowrap ${toneCls[tone]} ${className}`}
    >
      {children}
    </span>
  );
});

/* -------------------------------------------------------------------------- */
/* CountUpNumber                                                              */
/* -------------------------------------------------------------------------- */
export const CountUpNumber = React.memo(function CountUpNumber({
  value,
  suffix = '',
  prefix = '',
  duration = 1.1,
  className = '',
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const objRef = useRef({ val: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(Math.round(value));
      return;
    }

    const tween = gsap.to(objRef.current, {
      val: value,
      duration,
      ease: 'power3.out',
      onUpdate: () => setDisplay(Math.round(objRef.current.val)),
    });

    return () => {
      tween.kill();
    };
  }, [value, duration]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
});

/* -------------------------------------------------------------------------- */
/* ProgressRing (0 -> value in 1.2s easeOut)                                  */
/* -------------------------------------------------------------------------- */
export const ProgressRing = React.memo(function ProgressRing({
  value,
  size = 140,
  stroke = 14,
  label = 'Match',
  trackColor = '#EDE2CE',
  accentColor,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  trackColor?: string;
  accentColor?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;
  const ringRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const circle = ringRef.current;
    if (!circle) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      circle.style.strokeDashoffset = `${targetOffset}`;
      return;
    }

    const tween = gsap.fromTo(
      circle,
      { strokeDashoffset: circumference },
      { strokeDashoffset: targetOffset, duration: 1.2, ease: 'power3.out' }
    );
    return () => {
      tween.kill();
    };
  }, [circumference, targetOffset]);

  const strokeFill =
    accentColor || (clamped >= 75 ? '#0B211A' : clamped >= 50 ? '#FF7A29' : '#7C5CFF');

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-label={`${label}: ${clamped}%`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#0B211A"
          strokeWidth={stroke + 3}
          strokeOpacity={0.14}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          ref={ringRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeFill}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <CountUpNumber
          value={clamped}
          suffix="%"
          duration={1.2}
          className="font-heading text-2xl sm:text-3xl font-bold text-[#0B211A]"
        />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5A4A]">
          {label}
        </span>
      </div>
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/* SectionHeading                                                             */
/* -------------------------------------------------------------------------- */
export const SectionHeading = React.memo(function SectionHeading({
  eyebrow,
  title,
  highlightWord,
  subtitle,
  dark = false,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  highlightWord?: string;
  subtitle?: string;
  dark?: boolean;
  center?: boolean;
}) {
  const renderTitle = () => {
    if (!highlightWord || !title.includes(highlightWord)) return title;
    const parts = title.split(highlightWord);
    return (
      <>
        {parts[0]}
        <span className="inline-block bg-[#D6FF3F] text-[#0B211A] px-2.5 py-0.5 rounded-lg border-2 border-[#0B211A] -rotate-1 mx-0.5">
          {highlightWord}
        </span>
        {parts.slice(1).join(highlightWord)}
      </>
    );
  };

  return (
    <div className={center ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      {eyebrow && (
        <span
          className={`inline-block text-xs font-bold uppercase tracking-widest mb-3 px-3 py-1 rounded-lg border-2 border-[#0B211A] ${
            dark ? 'bg-[#D6FF3F] text-[#0B211A]' : 'bg-[#FFF6E9] text-[#0B211A]'
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-heading text-3xl sm:text-4xl font-bold leading-[1.1] ${
          dark ? 'text-[#FFF6E9]' : 'text-[#0B211A]'
        }`}
      >
        {renderTitle()}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-sm sm:text-base leading-relaxed ${dark ? 'text-[#FFF6E9]/75' : 'text-[#5A5A4A]'}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/* RevealOnScroll (useInView once: true, transform + opacity only)            */
/* -------------------------------------------------------------------------- */
export function RevealOnScroll({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Skeleton Loaders (Dashboard, Roadmap, Assessment, Generic Page)            */
/* -------------------------------------------------------------------------- */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-36 rounded-[20px] bg-[#0B211A]/15 border-2 border-[#0B211A]/20" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-6 h-60 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        <div className="md:col-span-3 h-60 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        <div className="md:col-span-3 h-60 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        <div className="md:col-span-7 h-56 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        <div className="md:col-span-5 h-56 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
      </div>
    </div>
  );
}

export function RoadmapSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading roadmap">
      <div className="h-28 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
      <div className="space-y-4 pl-6 border-l-2 border-[#0B211A]/20">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        ))}
      </div>
    </div>
  );
}

export function AssessmentSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading assessments">
      <div className="h-20 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 h-80 rounded-[20px] bg-white border-2 border-[#0B211A]/20" />
        <div className="lg:col-span-7 h-80 rounded-[20px] bg-[#0B211A]/15 border-2 border-[#0B211A]/20" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="nb-card p-6 w-full max-w-md space-y-3 animate-pulse">
        <div className="h-5 w-32 bg-[#D6FF3F] rounded-md border border-[#0B211A]" />
        <div className="h-4 w-3/4 bg-[#0B211A]/15 rounded" />
        <div className="h-4 w-1/2 bg-[#0B211A]/10 rounded" />
      </div>
    </div>
  );
}
