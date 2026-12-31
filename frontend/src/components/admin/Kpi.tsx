'use client';

import type { PointerEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  BedDouble,
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  Mail,
  Send,
} from 'lucide-react';
import { CountUp } from '@/components/effects/CountUp';
import { cn } from '@/lib/utils';
import { serif } from './ui';

export type KpiIconName = 'bed' | 'calendar' | 'calendarCheck' | 'chat' | 'clock';
export type KpiVariant = 'room' | 'arrivals' | 'leads' | 'confirm';

const KPI_ICONS = {
  bed: BedDouble,
  calendar: Calendar,
  calendarCheck: CalendarCheck,
  chat: Mail,
  clock: Clock,
} as const;

function renderAnimatedValue(raw: string) {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    return <CountUp to={Number(trimmed)} from={0} durationMs={700} />;
  }
  const ratioMatch = /^(\d+)(\s*\/\s*\d+)$/.exec(trimmed);
  if (ratioMatch) {
    return (
      <>
        <CountUp to={Number(ratioMatch[1])} from={0} durationMs={700} />
        <span className="text-[#c8c0b4]">{ratioMatch[2]}</span>
      </>
    );
  }
  return raw;
}

export function Kpi({
  label,
  value,
  note,
  icon,
  href,
  progress,
  variant,
  trendUp,
}: {
  label: string;
  value: string;
  note: string;
  icon?: KpiIconName;
  href?: string;
  progress?: number;
  variant?: KpiVariant;
  trendUp?: boolean;
}) {
  const IconComp = icon ? KPI_ICONS[icon] : null;
  const clampedProgress =
    progress !== undefined ? Math.max(0, Math.min(100, Math.round(progress))) : undefined;

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const content = (
    <>
      {/* Cursor-tracked champagne radial spotlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(228, 204, 150, 0.14), transparent 72%)',
        }}
      />

      {/* Subtle right-side decorative artwork matching each metric */}
      {variant === 'room' && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-[56%] overflow-hidden rounded-r-[22px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/gallery/684716070.jpg"
            alt=""
            className="h-full w-full object-cover opacity-[0.28] transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-[0.36]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a1612] via-[#1a1612]/60 to-transparent" />
        </div>
      )}

      {variant === 'arrivals' && (
        <svg
          aria-hidden
          viewBox="0 0 180 120"
          fill="none"
          className="pointer-events-none absolute -bottom-3 right-0 h-28 w-44 text-[#e4cc96]/[0.07] transition-transform duration-500 group-hover:translate-x-1"
        >
          <path d="M20 120C55 40 120 20 180 28V120H20Z" fill="currentColor" />
          <path
            d="M45 120C76 58 130 42 180 50"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      )}

      {variant === 'leads' && (
        <Send
          aria-hidden
          strokeWidth={1.25}
          className="pointer-events-none absolute -bottom-2 right-2 size-20 rotate-[-10deg] text-[#e4cc96]/[0.09] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:translate-x-1 group-hover:text-[#e4cc96]/[0.16]"
        />
      )}

      {variant === 'confirm' && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-[#e4cc96]/30 bg-[#c6a15b]/20 text-[#f1dda8] transition-all duration-300 group-hover:scale-110 group-hover:border-[#e4cc96]/60 group-hover:bg-[#c6a15b]/35"
        >
          <Check className="size-5" strokeWidth={2.2} />
        </span>
      )}

      <div className="relative z-10 flex items-start gap-3.5">
        {IconComp && (
          <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-[#c6a15b]/25 bg-[#c6a15b]/15 text-[#e8ce95] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#e8ce95] group-hover:text-[#14100b]">
            <IconComp className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </span>
        )}
        <div className="min-w-0 flex-1 pr-6">
          <p className="truncate text-[13px] font-medium text-[#d8d1c5]">{label}</p>
          <p
            className={cn(
              serif,
              'mt-1.5 text-[34px] leading-none tracking-tight tabular-nums text-[#fffdf8]',
            )}
          >
            {renderAnimatedValue(value)}
          </p>
          <p
            className={cn(
              'mt-2 flex items-center gap-1 text-xs',
              trendUp ? 'text-[#5cd69a]' : 'text-[#a8a093]',
            )}
          >
            {trendUp && <ArrowUp className="size-3 shrink-0" aria-hidden />}
            <span className="truncate">{note}</span>
          </p>
        </div>
      </div>

      {clampedProgress !== undefined && clampedProgress > 0 && (
        <div
          className="relative z-10 mt-3 h-1 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clampedProgress}
          aria-label={label}
        >
          <span
            className="block h-full rounded-full bg-gradient-to-r from-[#b8914a] to-[#f1dda8] transition-[width] duration-700 ease-out"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
    </>
  );

  const wrapperClass = cn(
    'group relative block overflow-hidden rounded-[22px] border border-white/[0.09] bg-[linear-gradient(145deg,rgb(32_28_23/90%),rgb(20_18_15/92%))] px-5 py-5 shadow-[0_14px_38px_rgb(0_0_0/36%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl transition-all duration-300',
    href &&
      'hover:-translate-y-1 hover:border-[#c6a15b]/45 hover:shadow-[0_22px_48px_rgb(0_0_0/48%),0_0_0_1px_rgb(228_204_150/15%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a15b] motion-reduce:transform-none',
  );

  if (href) {
    return (
      <Link href={href} onPointerMove={handlePointerMove} className={wrapperClass}>
        {content}
      </Link>
    );
  }

  return (
    <section onPointerMove={handlePointerMove} className={wrapperClass}>
      {content}
    </section>
  );
}
