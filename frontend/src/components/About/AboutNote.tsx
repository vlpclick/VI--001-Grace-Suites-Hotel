'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { CardSwap } from '@/components/effects/CardSwap';
import { ShinyText } from '@/components/effects/ShinyText';

const NOTE_CARDS = [
  {
    title: 'Warm Reception',
    caption: 'Arrivals welcomed 24 hours a day',
    image: '/images/gallery/room8.jpg',
  },
  {
    title: 'Unhurried Comfort',
    caption: 'Calm guest suites designed for rest',
    image: '/images/gallery/room3.jpg',
  },
  {
    title: 'Sunlit Atrium',
    caption: 'Botanical landings on every floor',
    image: '/images/gallery/room6.jpg',
  },
] as const;
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { NOTE, serif } from './about-data';
import { cn } from '@/lib/utils';

export function AboutNote() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.about-note-item', {
        autoAlpha: 0,
        y: 22,
        duration: 0.75,
        stagger: 0.14,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.6fr] md:gap-20">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
            <ShinyText text="From Our Team" />
          </p>
          <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
            <BlurText text="A note to our guests" />
          </h2>
          <CardSwap cards={NOTE_CARDS} />
        </div>
        <div className="border-l border-primary/35 pl-6 sm:pl-10">
          {NOTE.paragraphs.map((p) => (
            <p key={p} className={cn(serif, 'about-note-item mb-6 max-w-[40ch] text-xl leading-9 text-foreground/90')}>
              {p}
            </p>
          ))}
          <p className="about-note-item mt-8 text-sm tracking-wide text-primary">{NOTE.signature}</p>
        </div>
      </div>
    </section>
  );
}
