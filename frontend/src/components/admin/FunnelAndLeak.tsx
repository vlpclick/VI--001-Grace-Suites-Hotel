'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  BedDouble,
  CheckCircle2,
  Eye,
  FileText,
  Send,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FILTERS, FUNNEL, LEAK_NOTES, LEAK_TIPS, STEPS, type Filter } from './dashboard-data';
import { focusRing, serif } from './ui';

const STEP_ICONS = [Eye, BedDouble, FileText, Send, CheckCircle2] as const;

const fmt = (n: number) => n.toLocaleString('en-IN');

/** Fixed stepped visual heights matching the editorial funnel curve while keeping real drop ratios visible. */
function computeBarHeights(values: number[]): number[] {
  const max = values[0] || 1;
  return values.map((v, i) => {
    const ratio = v / max;
    // Blend true ratio with a gentle floor so small final steps stay legible with their centered icon
    if (i === 0) return 100;
    return Math.max(32, Math.min(92, Math.round(28 + Math.pow(ratio, 0.56) * 68)));
  });
}

/** Builds a smooth Catmull-like cubic bezier SVG path across the 5 bar tops (viewBox 0..500 x 0..180). */
function buildTrendPath(heightsPct: number[]): string {
  const trackH = 180;
  const pts = heightsPct.map((h, i) => ({
    x: i * 100 + 50,
    y: trackH - (h / 100) * (trackH - 12) - 4,
  }));
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const cpX = (prev.x + cur.x) / 2;
    d += ` C ${cpX} ${prev.y}, ${cpX} ${cur.y}, ${cur.x} ${cur.y}`;
  }
  return d;
}

export function FunnelAndLeak() {
  const [segment, setSegment] = useState<Filter>('All guests');
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const steps = FUNNEL[segment];
  const visited = steps[0] || 1;
  const drops = useMemo(
    () => steps.map((v, i) => (i === 0 ? 0 : 1 - v / (steps[i - 1] || 1))),
    [steps],
  );
  const leak = useMemo(
    () => drops.reduce((best, d, i) => (i > 0 && d > drops[best] ? i : best), 1),
    [drops],
  );
  const lost = steps[leak - 1] - steps[leak];
  const heights = useMemo(() => computeBarHeights(steps), [steps]);
  const trendPath = useMemo(() => buildTrendPath(heights), [heights]);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      {/* Booking Funnel */}
      <section
        aria-labelledby="funnel-title"
        className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-[linear-gradient(155deg,rgb(30_26_21/90%),rgb(17_15_12/94%))] p-5 shadow-[0_18px_50px_rgb(0_0_0/38%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-medium text-[#d8c395]">
              <span aria-hidden className="inline-block h-3.5 w-[2px] rounded-full bg-[#e4c47d]" />
              Booking Funnel <span className="text-[#8f877a]">·</span>{' '}
              <span className="text-[#b8b0a3]">Last 30 Days</span>
            </p>
            <h2
              id="funnel-title"
              className={cn(serif, 'mt-2 text-2xl font-normal tracking-tight text-[#fffdf8] sm:text-[32px]')}
            >
              Visit to stay in five steps
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Guest segment"
            className="inline-flex gap-0.5 rounded-full border border-white/10 bg-black/35 p-1"
          >
            {FILTERS.map((label) => {
              const selected = segment === label;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSegment(label)}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200',
                    focusRing,
                    selected ? 'text-[#14100b]' : 'text-[#b8b0a3] hover:text-[#fffdf8]',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="funnel-segment-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f0d8a1] to-[#d6b36b] shadow-[0_4px_14px_rgb(198_161_91/32%)]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stepped columns with curved SVG connector */}
        <div className="mt-7 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="relative min-w-[480px] lg:min-w-0">
            {/* Curved trend connector running behind/across bar crowns */}
            <svg
              aria-hidden
              viewBox="0 0 500 180"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[180px] w-full overflow-visible"
            >
              <motion.path
                key={segment}
                d={trendPath}
                fill="none"
                stroke="url(#funnelCurveGrad)"
                strokeWidth="1.5"
                strokeDasharray="0"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
              <defs>
                <linearGradient id="funnelCurveGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f1dda8" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#c6a15b" stopOpacity="0.35" />
                </linearGradient>
              </defs>
            </svg>

            <ol className="relative grid grid-cols-5 gap-2.5 sm:gap-3.5">
              {steps.map((v, i) => {
                const Icon = STEP_ICONS[i];
                const pct = (v / visited) * 100;
                const dropPct = Math.round(drops[i] * 100);
                const isLeak = i === leak;
                const isHovered = hoveredStep === i;
                const barH = heights[i];

                return (
                  <li
                    key={STEPS[i]}
                    onMouseEnter={() => setHoveredStep(i)}
                    onMouseLeave={() => setHoveredStep(null)}
                    className="group relative flex flex-col"
                  >
                    {/* Step hover tooltip */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.14 }}
                          className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border border-[#c6a15b]/35 bg-[#13100d]/95 px-3 py-2 text-center shadow-[0_14px_30px_rgb(0_0_0/55%)] backdrop-blur-md"
                        >
                          <p className="text-[11px] font-semibold text-[#fffdf8]">
                            {STEPS[i]}: {fmt(v)}
                          </p>
                          <p className="text-[10px] text-[#d8c395]">
                            {i === 0
                              ? 'Entry point'
                              : `${Math.round((v / (steps[i - 1] || 1)) * 100)}% kept from ${STEPS[i - 1]}`}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Labels above bar */}
                    <div className="mb-3 flex flex-col justify-end" style={{ minHeight: 86 }}>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a39a8c]">
                        {String(i + 1).padStart(2, '0')} · {STEPS[i]}
                      </p>
                      <p
                        className={cn(
                          'mt-1 text-2xl font-semibold leading-none tabular-nums text-[#fffdf8] transition-colors',
                          isHovered && 'text-[#f1dda8]',
                        )}
                      >
                        {fmt(v)}
                      </p>
                      <div className="mt-2 h-6">
                        {i === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5cd69a]">
                            <ArrowUp className="size-3" aria-hidden />
                            100.0% of visitors
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-transform duration-200 group-hover:scale-105',
                              isLeak
                                ? 'bg-[#462118] text-[#ff9f88] ring-1 ring-[#ff9f88]/45'
                                : 'bg-[#352019] text-[#f09a82]',
                            )}
                          >
                            <ArrowDown className="size-2.5" aria-hidden />−{dropPct}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bar track */}
                    <div className="relative h-[180px]">
                      <motion.div
                        key={`${segment}-${i}`}
                        initial={{ height: '0%', opacity: 0.5 }}
                        animate={{
                          height: `${barH}%`,
                          opacity: 1,
                          y: isHovered ? -4 : 0,
                        }}
                        transition={{
                          height: { duration: 0.65, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
                          y: { type: 'spring', stiffness: 400, damping: 28 },
                        }}
                        className={cn(
                          'absolute inset-x-0 bottom-0 flex items-center justify-center overflow-hidden rounded-t-2xl border-x border-t transition-shadow duration-300',
                          isLeak
                            ? 'border-[#f5dfa9]/55 bg-gradient-to-b from-[#eed49b] via-[#cfa860] to-[#685028]'
                            : 'border-[#f1dda8]/35 bg-gradient-to-b from-[#ebd29d] via-[#c7a059] to-[#4e3d21]',
                          isHovered && 'shadow-[0_0_28px_rgb(228_204_150/28%)]',
                        )}
                      >
                        {/* Top metallic highlight sheen */}
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#fff8e6]/80 to-transparent"
                        />
                        {/* Diagonal soft shimmer on hover */}
                        <span
                          aria-hidden
                          className={cn(
                            'pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent transition-opacity duration-300',
                            isHovered ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <Icon
                          aria-hidden
                          className="relative z-10 size-5 text-[#1a140d]/80 transition-transform duration-200 group-hover:scale-110"
                          strokeWidth={1.85}
                        />
                      </motion.div>
                    </div>
                    <span className="sr-only">{pct.toFixed(1)}% of visitors</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <p className="mt-5 flex items-center gap-2 text-xs text-[#9c9487]">
          <BarChart3 className="size-3.5 text-[#c6a15b]" aria-hidden />
          Sample data. Connect your analytics to see real numbers.
        </p>
      </section>

      {/* Biggest Leak card */}
      <aside
        aria-labelledby="leak-title"
        className="group relative flex flex-col overflow-hidden rounded-[24px] border border-white/[0.09] bg-[linear-gradient(155deg,rgb(32_28_22/92%),rgb(18_15_12/96%))] p-6 shadow-[0_18px_50px_rgb(0_0_0/38%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl sm:p-7"
      >
        {/* Decorative warm flowing lines */}
        <svg
          aria-hidden
          viewBox="0 0 280 220"
          fill="none"
          className="pointer-events-none absolute bottom-0 right-0 h-48 w-64 text-[#e4cc96]/[0.09]"
        >
          <path
            d="M0 220C80 180 140 120 280 90V220H0Z"
            fill="currentColor"
          />
          <path
            d="M20 220C95 160 175 110 280 65"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#c6a15b]/12 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className="relative z-10 flex flex-1 flex-col">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#e4cc96]">
            <span className="size-1.5 rounded-full bg-[#e4a66d] shadow-[0_0_8px_#e4a66d]" />
            Biggest leak
          </p>

          <h2 id="leak-title" className="mt-4 text-[17px] font-medium text-[#fffdf8]">
            {STEPS[leak - 1]} <span className="text-[#c6a15b]">→</span> {STEPS[leak]}
          </h2>

          <div className="mt-4 flex items-center gap-3">
            <motion.span
              key={`${segment}-${leak}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(serif, 'text-[56px] leading-none tracking-tight tabular-nums text-[#e8ce95]')}
            >
              −{Math.round(drops[leak] * 100)}%
            </motion.span>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-[#d1c9bc]">
              drop-off
            </span>
          </div>

          <p className="mt-5 text-[14px] leading-relaxed text-[#b8b0a3]">
            {LEAK_NOTES[leak - 1]}
          </p>

          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/30 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#a39a8c]">Guests lost at this step</span>
                    <b className="tabular-nums text-[#fffdf8]">{fmt(lost)}</b>
                  </div>
                  <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
                    <span
                      className="h-full rounded-full bg-gradient-to-r from-[#b8914a] to-[#f1dda8]"
                      style={{ width: `${(steps[leak] / (steps[leak - 1] || 1)) * 100}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] text-[#8f877a]">
                    <span>{fmt(steps[leak])} continued</span>
                    <span>{fmt(steps[leak - 1])} reached</span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {LEAK_TIPS[leak - 1].map((tip) => (
                    <li key={tip} className="flex gap-2.5 text-xs leading-relaxed text-[#d8d1c5]">
                      <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rotate-45 bg-[#c6a15b]" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6">
            <button
              type="button"
              onClick={() => setDetailsOpen((v) => !v)}
              aria-expanded={detailsOpen}
              className={cn(
                'group/btn inline-flex h-10 items-center gap-2 rounded-full border border-[#c6a15b]/45 bg-transparent px-4 text-xs font-medium text-[#e8ce95] transition-all duration-200 hover:border-[#e8ce95] hover:bg-[#e8ce95] hover:text-[#14100b]',
                focusRing,
              )}
            >
              {detailsOpen ? 'Hide Details' : 'View Details'}
              <ArrowRight
                className={cn(
                  'size-3.5 transition-transform duration-200',
                  detailsOpen ? 'rotate-90' : 'group-hover/btn:translate-x-0.5',
                )}
                aria-hidden
              />
            </button>

            {detailsOpen && (
              <Link
                href="/admin/leads"
                className="inline-flex h-10 items-center rounded-full px-3 text-xs font-medium text-[#e8ce95] underline-offset-4 hover:underline"
              >
                Open leads
              </Link>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
