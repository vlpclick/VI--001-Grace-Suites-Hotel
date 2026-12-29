'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { ROOM_IMAGE, serif } from '@/components/booking/booking-data';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** GSAP ScrollTrigger parallax locked with Lenis: photo drifts down while text rises cleanly. */
export function BookingHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.booking-hero-bg',
        { yPercent: -8, scale: 1.08 },
        {
          yPercent: 10,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      );

      gsap.to('.booking-hero-copy', {
        yPercent: -22,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom 35%',
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[70svh] items-end overflow-hidden px-[6vw] pt-28 pb-48"
    >
      <div
        aria-hidden
        style={{ backgroundImage: `url("${ROOM_IMAGE}")` }}
        className="booking-hero-bg absolute inset-x-0 -top-[15%] -bottom-[15%] -z-20 bg-cover bg-[position:40%_center] will-change-transform"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,var(--background)_2%,rgb(8_8_8/55%)_45%,rgb(8_8_8/45%))]"
      />

      <div className="booking-hero-copy mx-auto w-full max-w-5xl will-change-transform">
        <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
          <ShinyText text="Grace Suites · Direct Reservations" />
        </p>
        <h1
          className={cn(
            serif,
            'max-w-[14ch] text-5xl leading-[1.02] font-normal tracking-tight text-[#fffdf8] md:text-7xl',
          )}
        >
          <BlurText text="Stay with us in Kanpur" />
        </h1>
        <p className="mt-5 max-w-[46ch] text-[15px] leading-7 text-[#fffdf8]/80">
          Send us your dates and we will reply personally with availability and the rate.
        </p>
      </div>
    </section>
  );
}
