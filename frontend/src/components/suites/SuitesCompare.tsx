'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
  type Suite,
} from './suites-data';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

type RateFocus = 'all' | 'single' | 'double';

export function SuitesCompare({ suites }: { suites: Suite[] }) {
  const [focusedSlug, setFocusedSlug] = useState<string | null>(
    suites[suites.length - 1]?.slug ?? null,
  );
  const [rateFocus, setRateFocus] = useState<RateFocus>('all');

  const rows: {
    id: string;
    label: string;
    kind?: 'single' | 'double';
    value: (suite: Suite) => string;
  }[] = [
    { id: 'single', kind: 'single', label: 'Single occupancy', value: (s) => `${inr(s.singleRate)} / night` },
    { id: 'double', kind: 'double', label: 'Double occupancy', value: (s) => `${inr(s.doubleRate)} / night` },
    { id: 'extra', label: 'Extra person', value: () => `${inr(EXTRA_PERSON_CHARGE)} / night` },
    { id: 'size', label: 'Size', value: (s) => s.size },
    { id: 'bed', label: 'Bed', value: (s) => s.bed },
    { id: 'view', label: 'View', value: (s) => s.view },
    { id: 'timing', label: 'Check-in / Check-out', value: () => `${CHECK_IN_DISPLAY} / ${CHECK_OUT_DISPLAY}` },
  ];

  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
              <ShinyText text="At a Glance" />
            </p>
            <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
              <BlurText text="Tariff & comparison" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Taxes are charged extra. Select facilities are available on request and may incur
              additional charges.
            </p>
          </div>

          <div
            role="group"
            aria-label="Highlight occupancy rate"
            className="inline-flex border border-[#C6A15B]/35 bg-[#080808] p-1 text-[10px] uppercase tracking-[0.16em]"
          >
            {(
              [
                { id: 'all', label: 'All rates' },
                { id: 'single', label: 'Single' },
                { id: 'double', label: 'Double' },
              ] as const
            ).map((opt) => {
              const active = rateFocus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRateFocus(opt.id)}
                  className={cn(
                    'px-3.5 py-2 transition-colors',
                    active
                      ? 'bg-[#C6A15B] font-medium text-[#080808]'
                      : 'text-[#AAA398] hover:text-[#F4F0E8]',
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <SpotlightCard
          spotlightColor="rgba(198, 161, 91, 0.14)"
          className="mt-10 overflow-x-auto border border-[#C6A15B]/25 bg-[#0b0a08]/90 p-4 sm:p-6"
        >
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <caption className="sr-only">Comparison of Grace Suites rooms and tariff</caption>
            <thead>
              <tr className="border-b border-primary/45">
                <td className="py-4 pr-6 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Suite feature
                </td>
                {suites.map((s, idx) => {
                  const isFocused = focusedSlug === s.slug;
                  return (
                    <th
                      key={s.slug}
                      scope="col"
                      onMouseEnter={() => setFocusedSlug(s.slug)}
                      className={cn(
                        'cursor-pointer px-4 py-4 align-bottom transition-colors',
                        isFocused ? 'bg-[#C6A15B]/10' : 'hover:bg-white/[0.02]',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setFocusedSlug(s.slug)}
                        className="w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#C6A15B]">
                            0{idx + 1}
                          </span>
                          {idx === suites.length - 1 && (
                            <span className="border border-[#C6A15B]/50 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.16em] text-[#E4CC96]">
                              Signature
                            </span>
                          )}
                        </div>
                        <span className={cn(serif, 'mt-1 block text-xl font-normal text-[#fffdf8]')}>
                          {s.name}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isDimmed =
                  (rateFocus === 'single' && r.kind === 'double') ||
                  (rateFocus === 'double' && r.kind === 'single');
                const isHighlightedRow =
                  (rateFocus === 'single' && r.kind === 'single') ||
                  (rateFocus === 'double' && r.kind === 'double');

                return (
                  <tr
                    key={r.id}
                    className={cn(
                      'border-b border-border/70 transition-opacity duration-200',
                      isDimmed ? 'opacity-35' : 'opacity-100',
                    )}
                  >
                    <th scope="row" className="py-4 pr-6 font-normal text-muted-foreground">
                      {r.label}
                    </th>
                    {suites.map((s) => {
                      const isFocused = focusedSlug === s.slug;
                      return (
                        <td
                          key={s.slug}
                          onMouseEnter={() => setFocusedSlug(s.slug)}
                          className={cn(
                            'px-4 py-4 transition-colors',
                            isFocused ? 'bg-[#C6A15B]/10 text-[#fffdf8]' : 'text-[#e8e3da]',
                            isHighlightedRow && 'font-medium text-[#e4cc96]',
                          )}
                        >
                          {r.value(s)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              <tr>
                <td className="py-4 pr-6" />
                {suites.map((s, idx) => {
                  const isFocused = focusedSlug === s.slug;
                  return (
                    <td
                      key={s.slug}
                      onMouseEnter={() => setFocusedSlug(s.slug)}
                      className={cn('px-4 pt-5 pb-2 transition-colors', isFocused && 'bg-[#C6A15B]/10')}
                    >
                      <Link
                        href={`/booking?suite=${encodeURIComponent(s.name)}`}
                        className="inline-flex items-center gap-2 border-b border-[#C6A15B]/60 pb-1 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:text-[#FFFDF8]"
                      >
                        Book Tier 0{idx + 1} <ArrowUpRight className="size-3.5" aria-hidden />
                      </Link>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </SpotlightCard>
      </div>
    </section>
  );
}
