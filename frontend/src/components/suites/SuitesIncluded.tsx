'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { INCLUDED, serif } from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesIncluded() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.suite-perk-item', {
        autoAlpha: 0,
        y: 20,
        duration: 0.65,
        stagger: 0.08,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.4fr] md:gap-20">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
            <ShinyText text="Included With Every Stay" />
          </p>
          <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
            <BlurText text="In every suite" />
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">
            Whichever you choose, these come with your stay.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {INCLUDED.map((item, idx) => (
            <li key={item} className="suite-perk-item">
              <SpotlightCard className="border border-white/10 bg-[#120e0b]/70 px-5 py-4 transition-colors hover:border-primary/40">
                <span className="block font-mono text-[10px] text-[#C6A15B]">0{idx + 1}</span>
                <span className="mt-1 block text-[15px] text-foreground">{item}</span>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
