'use client';

import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { CHECK_IN_TIME, serif } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

const steps = [
  { title: 'Send your request', text: 'Choose your dates and suite and tell us about your visit.' },
  { title: 'We confirm', text: 'We check availability and email you the rate and next steps.' },
  { title: 'Arrive', text: `Check in from ${CHECK_IN_TIME}. We will have your room ready.` },
];

function Dot({ progress, at, reduce }: { progress: MotionValue<number>; at: number; reduce: boolean }) {
  const bg = useTransform(progress, [at - 0.06, at], ['#151515', '#c6a15b']);
  const border = useTransform(progress, [at - 0.06, at], ['#39352d', '#c6a15b']);
  return (
    <motion.span
      aria-hidden
      style={reduce ? { backgroundColor: '#c6a15b', borderColor: '#c6a15b' } : { backgroundColor: bg, borderColor: border }}
      className="absolute top-1.5 left-0 size-3.75 rounded-full border"
    />
  );
}

/** The gold line is a progress bar for the page's one real sequence: request, confirm, arrive. */
export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });

  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
            From request to arrival
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-7 text-muted-foreground">
            Booking with us takes three steps, and the first one is the form above.
          </p>
        </div>

        <div ref={ref} className="relative">
          <span aria-hidden className="absolute top-3 bottom-3 left-1.75 w-px bg-border" />
          <motion.span
            aria-hidden
            style={{ scaleY: reduce ? 1 : scrollYProgress }}
            className="absolute top-3 bottom-3 left-1.75 w-px origin-top bg-primary"
          />
          <ol className="grid gap-14">
            {steps.map((s, i) => (
              <li key={s.title} className="relative pl-10">
                <Dot progress={scrollYProgress} at={(i + 0.25) / steps.length} reduce={reduce} />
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
