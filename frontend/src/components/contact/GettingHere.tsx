'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { WAYS_HERE, serif } from './contact-data';
import { cn } from '@/lib/utils';

export function GettingHere() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.getting-here-card', {
        autoAlpha: 0,
        y: 26,
        duration: 0.75,
        stagger: 0.14,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      });
      gsap.from('.getting-here-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
          <ShinyText text="Arrivals & Transfers" />
        </p>
        <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
          <BlurText text="Getting here" />
        </h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {WAYS_HERE.map((w, idx) => (
            <li key={w.title} className="getting-here-card">
              <SpotlightCard className="relative h-full border border-white/10 bg-[#120e0b]/75 p-6 transition-colors hover:border-primary/40">
                <span aria-hidden="true" className="getting-here-line absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#C6A15B] to-transparent" />
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#C6A15B]">0{idx + 1}</span>
                <h3 className={cn(serif, 'mt-3 text-2xl font-normal text-[#FFFDF8]')}>{w.title}</h3>
                <p className="mt-2 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">{w.text}</p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
