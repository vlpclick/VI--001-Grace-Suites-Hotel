'use client';

import { Sparkles } from 'lucide-react';
import { ScrollMorphShowcase } from '@/components/effects/ScrollMorphShowcase';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { CHECK_IN_DISPLAY, CHECK_OUT_DISPLAY, INCLUDED, serif } from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesIncluded() {
  return (
    <ScrollMorphShowcase
      introLeft="Every Suite"
      introRight="Comes Ready"
      cardSide="left"
      surface="obsidian"
      refreshPriority={1}
      emblem={<Sparkles className="size-10 text-[#E4CC96]" strokeWidth={1.5} />}
      editorialContent={
        <>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
            <ShinyText text="Included With Every Stay" />
          </p>
          <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight text-[#FFFDF8] md:text-5xl')}>
            In every suite
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-7 text-muted-foreground">
            Whichever tier you choose, these thoughtful essentials come with your stay.
          </p>
          <ul className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {INCLUDED.map((item, idx) => (
              <li key={item}>
                <SpotlightCard className="border border-white/10 bg-[#120e0b]/75 px-4 py-3 transition-colors hover:border-primary/40">
                  <span className="block font-mono text-[9px] text-[#C6A15B]">0{idx + 1}</span>
                  <span className="mt-0.5 block text-sm text-foreground">{item}</span>
                </SpotlightCard>
              </li>
            ))}
          </ul>
        </>
      }
      cardContent={
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/gallery/684716070.jpg")' }}
            role="img"
            aria-label="In-suite comfort and daylight window at Grace Suites"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent"
          />
          <div className="relative z-10 flex h-full flex-col justify-end p-6">
            <div className="border border-white/15 bg-[#080808]/65 px-4 py-3 backdrop-blur-md">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                Check-in {CHECK_IN_DISPLAY} · Check-out {CHECK_OUT_DISPLAY}
              </p>
              <p className="mt-1 font-heading text-xl text-[#FFFDF8]">
                Prepared before you arrive
              </p>
            </div>
          </div>
        </>
      }
    />
  );
}
