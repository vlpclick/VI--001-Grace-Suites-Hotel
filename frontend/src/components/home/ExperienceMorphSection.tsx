'use client';

import Link from 'next/link';
import { ArrowUpRight, Crown, MapPin } from 'lucide-react';
import { Magnet } from '@/components/effects/Magnet';
import { ScrollMorphShowcase } from '@/components/effects/ScrollMorphShowcase';
import { ShinyText } from '@/components/effects/ShinyText';
import { SITE_CONFIG } from '@/lib/constants';

export function ExperienceMorphSection() {
  return (
    <ScrollMorphShowcase
      ariaLabelledBy="experience-title"
      introLeft="Make Room"
      introRight="For What Matters"
      cardSide="right"
      surface="obsidian"
      refreshPriority={1}
      emblem={<Crown className="size-10 text-[#E4CC96]" strokeWidth={1.5} />}
      editorialContent={
        <>
          <p className="section-eyebrow text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="More than a place to stay" />
          </p>
          <h2
            id="experience-title"
            className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight text-[#FFFDF8] sm:text-6xl lg:text-7xl"
          >
            Make room for <em className="font-normal text-[#E4CC96]">what matters.</em>
          </h2>
          <p className="mt-6 max-w-md text-[14px] leading-7 text-[#F4F0E8]/75">
            Whether Kanpur is a destination or a welcome pause along the way, let your stay be the
            easy, restorative part of the journey.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Magnet padding={32} strength={4}>
              <Link
                href="/booking"
                className="inline-flex h-12 items-center gap-3 bg-[#C6A15B] px-7 text-[10px] font-medium uppercase tracking-[0.18em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
              >
                Reserve your stay <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Magnet>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border-b border-[#C6A15B]/65 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:text-[#FFFDF8]"
            >
              Get in touch <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      }
      cardContent={
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/gallery/695461274.jpg")' }}
            role="img"
            aria-label="Grace Suites twilight facade in Kanpur"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080808]/95 via-[#080808]/30 to-[#080808]/25"
          />

          <div className="relative z-10 flex h-full flex-col items-center justify-center p-7 text-center">
            <div className="size-16 overflow-hidden rounded-full border-2 border-[#E4CC96]/70 bg-[#080808] shadow-xl">
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
              />
            </div>
            <p className="mt-4 font-heading text-2xl tracking-wide text-[#FFFDF8]">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]">
              <MapPin className="size-3 text-[#C6A15B]" aria-hidden="true" />
              {SITE_CONFIG.location}
            </p>

            <div className="mt-6 w-full max-w-[260px] border border-white/15 bg-[#080808]/65 px-4 py-3 backdrop-blur-md">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#AAA398]">Welcome back</p>
              <p className="mt-1 text-xs text-[#F4F0E8]/90">
                Direct concierge · Best available rate
              </p>
            </div>
          </div>
        </>
      }
    />
  );
}
