'use client';

import { useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { FILTERS, FUNNEL, STEPS, type Filter } from './dashboard-data';
import { glass, label } from './glass';
import { cn } from '@/lib/utils';

const FILLS = [
  'from-[#f4e4b7] to-[#c6a15b]',
  'from-[#e4cc96] to-[#ac8547]',
  'from-[#c6a15b] to-[#8a682f]',
  'from-[#a98244] to-[#6e532a]',
  'from-[#765b30] to-[#3a2f1e]',
];

export function FunnelCard() {
  const [filter, setFilter] = useState<Filter>('All guests');
  const data = FUNNEL[filter];
  const top = data[0];
  const fmt = (n: number) => n.toLocaleString('en-IN');

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="funnel-title" className={cn(glass, 'rounded-[32px] p-7 sm:p-9')}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className={label}>Booking funnel, last 30 days</p>
            <h2 id="funnel-title" className="mt-2 text-3xl tracking-tight sm:text-[34px]">Visit to stay in five steps</h2>
          </div>
          <div role="group" aria-label="Filter guests" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  'h-9 rounded-full px-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none',
                  filter === f ? 'bg-[#c6a15b] text-[#080808]' : 'border border-[#f4f0e8]/10 bg-[#080808]/45 text-[#aaa398] hover:border-[#c6a15b]/30 hover:bg-white/5 hover:text-[#f4f0e8]',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ol className="mt-10 grid grid-cols-5 gap-3 sm:gap-6">
          {data.map((n, i) => {
            const drop = i > 0 ? Math.round((1 - n / data[i - 1]) * 100) : 0;
            const pct = (n / top) * 100;
            return (
              <li key={STEPS[i]} className="relative flex h-[340px] min-w-0 flex-col justify-end">
                {i > 0 && (
                  <span className="absolute bottom-5 -left-5 z-10 rounded-full border border-[#c6a15b]/25 bg-[#c6a15b]/10 px-2 py-0.5 text-[10px] text-[#e4cc96] sm:-left-7 sm:text-xs">
                    −{drop}%
                  </span>
                )}
                <p className={cn(label, 'truncate')}>{String(i + 1).padStart(2, '0')} · {STEPS[i]}</p>
                <p className="mt-1 text-xl tracking-tight tabular-nums sm:text-[32px]">{fmt(n)}</p>
                <p className="mb-3 text-[11px] text-[#aaa398] sm:text-xs">{((n / top) * 100).toFixed(1)}% of visitors</p>
                <motion.div
                  key={filter + i}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: `${Math.max(pct, 7) * 1.3}px`, maxHeight: 170 }}
                  className={cn('origin-bottom rounded-t-3xl rounded-b-lg border border-[#f4f0e8]/15 bg-gradient-to-b shadow-[0_0_24px_rgb(198_161_91/8%)]', FILLS[i])}
                />
              </li>
            );
          })}
        </ol>
      </section>
    </MotionConfig>
  );
}
