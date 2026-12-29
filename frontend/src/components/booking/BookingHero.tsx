'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ShinyText } from '@/components/effects/ShinyText';
import { ROOM_IMAGE, serif } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

/** The photo drifts slower than the page; the title lifts and fades as the form rises over it. */
export function BookingHero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  const imageY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-25%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[70svh] items-end overflow-hidden px-[6vw] pt-28 pb-48"
    >
      <motion.div
        aria-hidden
        style={{ y: reduce ? 0 : imageY, backgroundImage: `url("${ROOM_IMAGE}")` }}
        className="absolute inset-x-0 -top-[15%] -bottom-[15%] -z-20 bg-cover bg-[position:40%_center]"
      />
      {/* Darken, then melt into the page colour so the form card sits on a clean edge */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,var(--background)_2%,rgb(8_8_8/55%)_45%,rgb(8_8_8/45%))]"
      />

      <motion.div
        style={reduce ? undefined : { y: textY, opacity: textOpacity }}
        className="mx-auto w-full max-w-5xl"
      >
        <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
          <ShinyText text="Grace Suites · Direct Reservations" />
        </p>
        <h1
          className={cn(
            serif,
            'max-w-[14ch] text-5xl leading-[1.02] font-normal tracking-tight text-[#fffdf8] md:text-7xl',
          )}
        >
          Stay with us in Kanpur
        </h1>
        <p className="mt-5 max-w-[46ch] text-[15px] leading-7 text-[#fffdf8]/80">
          Send us your dates and we will reply personally with availability and the rate.
        </p>
      </motion.div>
    </section>
  );
}
