'use client';

import { Feather } from 'lucide-react';
import { ScrollMorphShowcase } from '@/components/effects/ScrollMorphShowcase';
import { ShinyText } from '@/components/effects/ShinyText';
import { NOTE, serif } from './about-data';
import { cn } from '@/lib/utils';

export function AboutNote() {
  return (
    <ScrollMorphShowcase
      introLeft="From Our Team"
      introRight="To Our Guests"
      cardSide="right"
      surface="charcoal"
      refreshPriority={1}
      emblem={<Feather className="size-10 text-[#E4CC96]" strokeWidth={1.5} />}
      editorialContent={
        <>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
            <ShinyText text="From Our Team" />
          </p>
          <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight text-[#FFFDF8] md:text-5xl')}>
            A note to our guests
          </h2>
          <div className="mt-8 border-l border-primary/40 pl-6">
            {NOTE.paragraphs.map((p) => (
              <p
                key={p}
                className={cn(serif, 'mb-5 max-w-[38ch] text-lg leading-8 text-foreground/90')}
              >
                {p}
              </p>
            ))}
            <p className="mt-6 text-sm tracking-wide text-[#E4CC96]">{NOTE.signature}</p>
          </div>
        </>
      }
      cardContent={
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/gallery/room6.jpg")' }}
            role="img"
            aria-label="Sunlit botanical staircase inside Grace Suites"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/20 to-transparent"
          />
          <div className="relative z-10 flex h-full flex-col justify-end p-6">
            <div className="border border-white/15 bg-[#080808]/65 px-4 py-3 backdrop-blur-md">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                Kanpur Hospitality
              </p>
              <p className="mt-1 font-heading text-xl text-[#FFFDF8]">
                Always personal, never rushed
              </p>
            </div>
          </div>
        </>
      }
    />
  );
}
