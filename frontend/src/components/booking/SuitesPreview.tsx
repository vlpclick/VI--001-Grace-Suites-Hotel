'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { serif, type Suite } from '@/components/suites/suites-data';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/store/hooks';
import { setSelectedRoomId, setSelectedSuite } from '@/store/slices/bookingSlice';

function scrollToReserveForm() {
  const target = document.getElementById('reserve');
  if (!target) return;
  const lenis = (window as unknown as { lenis?: { scrollTo: (t: Element, o?: object) => void } }).lenis;
  if (lenis) lenis.scrollTo(target, { offset: -90 });
  else target.scrollIntoView({ behavior: 'smooth' });
}

function SuiteCard({ suite, index }: { suite: Suite; index: number }) {
  const dispatch = useAppDispatch();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <li>
      {/* Reveal once: the photo opens downward like a curtain, then drifts as you scroll */}
      <motion.div
        ref={ref}
        initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
        animate={reduce || inView ? { clipPath: 'inset(0 0 0% 0)' } : undefined}
        transition={{ duration: 1.1, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[4/5] overflow-hidden"
      >
        <motion.div
          aria-hidden
          style={{
            y: reduce ? 0 : y,
            backgroundImage: `url("${suite.image}")`,
            backgroundPosition: suite.position,
          }}
          className="absolute inset-x-0 -top-[10%] -bottom-[10%] bg-cover"
        />
      </motion.div>

      <h3 className={cn(serif, 'mt-5 text-2xl font-normal')}>{suite.name}</h3>
      <p className="mt-1 max-w-[32ch] text-[15px] leading-7 text-muted-foreground">{suite.blurb}</p>
      <button
        type="button"
        onClick={() => {
          dispatch(setSelectedSuite(suite.name));
          dispatch(setSelectedRoomId(suite.slug));
          scrollToReserveForm();
        }}
        className="mt-3 text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
      >
        Request this suite
      </button>
    </li>
  );
}

export function SuitesPreview({ suites }: { suites: Suite[] }) {
  return (
    <section className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-6xl">
        <h2 className={cn(serif, 'max-w-[18ch] text-4xl font-normal tracking-tight md:text-5xl')}>
          Not sure which suite?
        </h2>
        <p className="mt-4 max-w-[44ch] text-[15px] leading-7 text-muted-foreground">
          Pick one below and we will fill it into the form for you.
        </p>
        <ul className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {suites.map((s, i) => (
            <SuiteCard key={s.name} suite={s} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
