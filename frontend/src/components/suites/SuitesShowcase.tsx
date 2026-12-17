'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { serif, type Suite } from './suites-data';
import { cn } from '@/lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;

function SuiteItem({
  suite,
  index,
  onActive,
}: {
  suite: Suite;
  index: number;
  onActive: (i: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // "Active" when the item crosses the middle band of the screen
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  const specs = [
    ['Size', suite.size],
    ['Bed', suite.bed],
    ['Sleeps', suite.sleeps],
    ['View', suite.view],
  ];

  return (
    <li ref={ref} id={suite.slug} className="flex min-h-[78svh] scroll-mt-24 flex-col justify-center py-10">
      {/* Phones: the photo sits inline, since there is no sticky column */}
      <div
        role="img"
        aria-label={suite.name}
        className="mb-8 aspect-[4/3] bg-cover md:hidden"
        style={{ backgroundImage: `url("${suite.image}")`, backgroundPosition: suite.position }}
      />

      <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>{suite.name}</h2>
      <p className={cn(serif, 'mt-3 max-w-[30ch] text-xl text-[var(--grace-gold-light)]')}>{suite.tagline}</p>
      <p className="mt-5 max-w-[46ch] text-[15px] leading-7 text-muted-foreground">{suite.description}</p>

      <dl className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-6 text-sm">
        {specs.map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="mt-1 text-foreground">{v}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-6 grid gap-1.5 text-sm text-muted-foreground">
        {suite.features.map((f) => (
          <li key={f} className="flex items-center gap-3">
            <span aria-hidden className="h-px w-4 bg-primary" />
            {f}
          </li>
        ))}
      </ul>

      <Button
        nativeButton={false}
        render={<Link href={`/booking?suite=${encodeURIComponent(suite.name)}`} />}
        className="mt-9 h-12 w-fit rounded-none border border-primary bg-primary px-8 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
      >
        Request this suite
      </Button>
    </li>
  );
}

/** One photo stays pinned while the suites scroll past; it changes as each suite reaches the middle. */
export function SuitesShowcase({ suites }: { suites: Suite[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const current = suites[active] ?? suites[0];
  if (!current) return null;

  return (
    <section className="px-[6vw] pb-[clamp(48px,6vw,96px)]">
      <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
        <div aria-hidden className="hidden md:block">
          <div className="sticky top-24 h-[calc(100svh-8rem)] overflow-hidden border border-primary/45">
            {suites.map((s, i) => (
              <motion.div
                key={s.slug}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.07 }}
                transition={{ duration: reduce ? 0 : 1, ease }}
                style={{ backgroundImage: `url("${s.image}")`, backgroundPosition: s.position }}
                className="absolute inset-0 bg-cover"
              />
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(8_8_8/70%),transparent_40%)]" />
            <AnimatePresence mode="wait">
              <motion.p
                key={current.slug}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease }}
                className={cn(serif, 'absolute bottom-6 left-7 text-2xl text-[#fffdf8]')}
              >
                {current.name}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <ol>
          {suites.map((s, i) => (
            <SuiteItem key={s.slug} suite={s} index={i} onActive={setActive} />
          ))}
        </ol>
      </div>
    </section>
  );
}
