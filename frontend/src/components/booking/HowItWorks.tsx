'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { CHECK_IN_TIME, serif } from '@/components/booking/booking-data';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const steps = [
  { title: 'Send your request', text: 'Choose your dates and suite and tell us about your visit.' },
  { title: 'We confirm', text: 'We check availability and email you the rate and next steps.' },
  { title: 'Arrive', text: `Check in from ${CHECK_IN_TIME}. We will have your room ready.` },
];

/** GSAP-choreographed booking sequence: progress line + stepped reveals. */
export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.how-line-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 72%',
            end: 'bottom 62%',
            scrub: true,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>('.how-step-item').forEach((step) => {
        const dot = step.querySelector('.how-step-dot');
        gsap.from(step, {
          autoAlpha: 0,
          x: 20,
          duration: 0.7,
          ease: GSAP_EASE,
          scrollTrigger: { trigger: step, start: 'top 80%', once: true },
        });
        if (dot) {
          gsap.fromTo(
            dot,
            { backgroundColor: '#151515', borderColor: '#39352d' },
            {
              backgroundColor: '#c6a15b',
              borderColor: '#c6a15b',
              duration: 0.4,
              scrollTrigger: { trigger: step, start: 'top 72%', once: true },
            },
          );
        }
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
            <ShinyText text="Three Easy Steps" />
          </p>
          <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
            <BlurText text="From request to arrival" />
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-7 text-muted-foreground">
            Booking with us takes three steps, and the first one is the form above.
          </p>
        </div>

        <div ref={ref} className="relative">
          <span aria-hidden className="absolute top-3 bottom-3 left-1.75 w-px bg-border" />
          <span
            aria-hidden
            className="how-line-fill absolute top-3 bottom-3 left-1.75 w-px origin-top bg-primary"
          />
          <ol className="grid gap-14">
            {steps.map((s) => (
              <li key={s.title} className="how-step-item relative pl-10">
                <span
                  aria-hidden
                  className="how-step-dot absolute top-1.5 left-0 size-3.75 rounded-full border border-[#c6a15b] bg-[#c6a15b]"
                />
                <h3 className={cn(serif, 'text-2xl font-normal')}>{s.title}</h3>
                <p className="mt-2 max-w-[40ch] text-[15px] leading-7 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
