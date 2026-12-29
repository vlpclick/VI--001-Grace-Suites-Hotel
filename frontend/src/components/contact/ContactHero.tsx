'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { BlurText } from '@/components/effects/BlurText';
import { LightRays } from '@/components/effects/LightRays';
import { ShinyText } from '@/components/effects/ShinyText';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { serif } from './contact-data';
import { cn } from '@/lib/utils';

export function ContactHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact-hero-reveal', {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        stagger: 0.12,
        ease: GSAP_EASE,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative overflow-hidden px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(40px,5vw,72px)]">
      <LightRays />
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="contact-hero-reveal text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
          <ShinyText text="Kanpur · Concierge" />
        </p>
        <h1
          className={cn(
            serif,
            'contact-hero-reveal mt-4 max-w-[12ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
          )}
        >
          <BlurText text="Get in touch" />
        </h1>
        <p className="contact-hero-reveal mt-6 max-w-[50ch] text-[15px] leading-7 text-muted-foreground">
          Write or call us about anything at all. If you are ready to stay, the{' '}
          <Link
            href="/booking"
            className="text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]"
          >
            reservation form
          </Link>{' '}
          is the quickest way.
        </p>
      </div>
    </section>
  );
}
