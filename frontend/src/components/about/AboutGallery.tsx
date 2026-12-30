'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { GALLERY, serif } from './about-data';
import { useReducedMotionFlag } from '@/lib/motion';
import { cn } from '@/lib/utils';

const AboutHouseStage = dynamic(
  () => import('./AboutHouseStage').then((mod) => mod.AboutHouseStage),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[430px] w-full place-items-center text-xs uppercase tracking-[0.22em] text-[#E4CC96] sm:h-[520px]">
        Preparing 3D gallery…
      </div>
    ),
  },
);

/** Interactive Three.js 3D spatial carousel for Around the house. */
export function AboutGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotionFlag();
  const current = GALLERY[activeIndex] ?? GALLERY[0];

  const prev = () => setActiveIndex((i) => (i - 1 + GALLERY.length) % GALLERY.length);
  const next = () => setActiveIndex((i) => (i + 1) % GALLERY.length);

  if (reducedMotion) {
    return (
      <section className="bg-card py-[clamp(72px,9vw,120px)]">
        <div className="mx-auto max-w-6xl px-[6vw]">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">Grace Suites · Spaces</p>
          <h2 className={cn(serif, 'mt-2 text-4xl font-normal tracking-tight md:text-5xl')}>
            Around the house
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY.map((g, idx) => (
              <li key={g.label} className="border border-primary/25 bg-[#120e0b] p-3">
                <div
                  className="aspect-[4/5] bg-cover"
                  style={{ backgroundImage: `url("${g.image}")`, backgroundPosition: g.position }}
                  role="img"
                  aria-label={g.label}
                />
                <p className="mt-3 font-mono text-[10px] text-[#C6A15B]">0{idx + 1}</p>
                <p className={cn(serif, 'mt-1 text-2xl text-[#FFFDF8]')}>{g.label}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{g.caption}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="around-house-title"
      className="relative overflow-hidden border-y border-white/10 bg-[#0b0907] py-[clamp(64px,8vw,108px)] text-[#F4F0E8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgb(198_161_91/12%),transparent_60%)]"
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-[6vw]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
            <ShinyText text="Spaces & Atmosphere" />
          </p>
          <h2
            id="around-house-title"
            className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight text-[#FFFDF8] md:text-5xl')}
          >
            <BlurText text="Around the house" />
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous space"
            className="grid size-10 place-items-center border border-primary/40 bg-[#120e0b]/80 text-[#E4CC96] transition hover:border-primary hover:bg-[#C6A15B] hover:text-[#080808]"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next space"
            className="grid size-10 place-items-center border border-primary/40 bg-[#120e0b]/80 text-[#E4CC96] transition hover:border-primary hover:bg-[#C6A15B] hover:text-[#080808]"
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-6">
        <AboutHouseStage items={GALLERY} activeIndex={activeIndex} onSelect={setActiveIndex} />
      </div>

      <div className="relative z-10 mx-auto mt-6 max-w-6xl px-[6vw]">
        <div className="grid gap-6 border-t border-white/10 pt-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C6A15B]">
              0{activeIndex + 1} / 0{GALLERY.length}
            </p>
            <h3 className={cn(serif, 'mt-1 text-3xl text-[#FFFDF8]')}>{current.label}</h3>
            <p className="mt-2 max-w-[54ch] text-sm leading-6 text-[#AAA398]">{current.caption}</p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Spaces around the house">
            {GALLERY.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'border px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] transition',
                    selected
                      ? 'border-[#C6A15B] bg-[#C6A15B] text-[#080808]'
                      : 'border-white/12 bg-white/[0.03] text-[#D8D2C6] hover:border-primary/50 hover:text-[#E4CC96]',
                  )}
                >
                  0{idx + 1} · {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
