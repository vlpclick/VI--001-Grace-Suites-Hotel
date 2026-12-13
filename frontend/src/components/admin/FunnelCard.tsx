'use client';

import { useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { FILTERS, FUNNEL, STEPS, type Filter } from './dashboard-data';
import { card, eyebrow, muted, serif, focusRing } from './ui';
import { cn } from '@/lib/utils';

const FILLS = [
  'from-[#f1e0b4] to-[#c6a15b]',
  'from-[#e4cc96] to-[#b08a42]',
  'from-[#d4b56f] to-[#8d6c2f]',
  'from-[#b08a42] to-[#6b501f]',
  'from-[#8d6c2f] to-[#4a3613]',
];
const BAR = 190; // tallest bar, in px

export function FunnelCard() {
  const [filter, setFilter] = useState<Filter>('All guests');
  const data = FUNNEL[filter];
  const top = data[0];

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="funnel-title" className={cn(card, 'p-7 sm:p-9')}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className={eyebrow}>Booking funnel, last 30 days</p>
            <h2 id="funnel-title" className={cn(serif, 'mt-2 text-3xl tracking-tight sm:text-4xl')}>Visit to stay in five steps</h2>
          </div>
          <div role="group" aria-label="Filter guests" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  'h-9 rounded-full px-4 text-sm transition',
                  focusRing,
                  filter === f ? 'bg-[#c6a15b] text-[#080808]' : 'border border-white/12 text-[#d8d2c6] hover:bg-white/10',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ol className="mt-8 grid grid-cols-5 gap-3 sm:gap-5">
          {data.map((n, i) => {
            const drop = i > 0 ? Math.round((1 - n / data[i - 1]) * 100) : null;
            return (
              <li key={STEPS[i]} className="flex min-w-0 flex-col justify-end" style={{ minHeight: BAR + 150 }}>
                <p className={cn(eyebrow, 'truncate !text-[#aaa398]')}>{String(i + 1).padStart(2, '0')} · {STEPS[i]}</p>
                <p className="mt-1 text-xl tracking-tight text-[#fffdf8] tabular-nums sm:text-[30px]">{n.toLocaleString('en-IN')}</p>
                <p className={cn('text-[11px] sm:text-xs', muted)}>{((n / top) * 100).toFixed(1)}% of visitors</p>
                <p className="mt-2 mb-3 h-6">
                  {drop !== null && (
                    <span className="inline-block rounded-full bg-[#3a1d16] px-2 py-0.5 text-[11px] text-[#ff9a7a] sm:text-xs">−{drop}%</span>
                  )}
                </p>
                <motion.div
                  key={filter + i}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: Math.max((n / top) * BAR, 10) }}
                  className={cn('origin-bottom rounded-t-2xl rounded-b-md bg-gradient-to-b', FILLS[i])}
                />
              </li>
            );
          })}
        </ol>
        <p className={cn('mt-5 text-xs', muted)}>Sample data. Connect your analytics to see real numbers.</p>
      </section>
    </MotionConfig>
  );
}
