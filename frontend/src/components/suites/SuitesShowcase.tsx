'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ClipMaskReveal } from '@/components/effects/ClipMaskReveal';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { Button } from '@/components/ui/button';
import { EXTRA_PERSON_CHARGE, serif, type Suite } from './suites-data';
import { cn } from '@/lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;
const inr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

function SuiteItem({
  suite,
  index,
  selectedImage,
  onSelectImage,
  onActive,
}: {
  suite: Suite;
  index: number;
  selectedImage: string;
  onSelectImage: (src: string) => void;
  onActive: (i: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  const specs = [
    ['Size', suite.size],
    ['Bed', suite.bed],
    ['Occupancy', suite.sleeps],
    ['View', suite.view],
  ];

  const gallery = suite.images.length > 0 ? suite.images : [suite.image];

  return (
    <li
      ref={ref}
      id={suite.slug}
      className="flex min-h-[78svh] scroll-mt-24 flex-col justify-center py-10"
    >
      {/* Phones: primary photo + thumbnail switcher */}
      <div className="mb-7 md:hidden">
        <ClipMaskReveal direction="up">
          <div
            role="img"
            aria-label={suite.name}
            className="aspect-[4/3] border border-primary/35 bg-cover bg-center"
            style={{ backgroundImage: `url("${selectedImage}")`, backgroundPosition: suite.position }}
          />
        </ClipMaskReveal>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">
        {String(index + 1).padStart(2, '0')} · Grace Suites
      </p>
      <h2 className={cn(serif, 'mt-2 text-4xl font-normal tracking-tight md:text-5xl')}>
        {suite.name}
      </h2>

      {/* Tariff grid */}
      <SpotlightCard
        spotlightColor="rgba(198, 161, 91, 0.16)"
        className="mt-5 grid max-w-md grid-cols-2 gap-3 border border-primary/35 bg-[#120e0b] p-4"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Single occupancy
          </p>
          <p className={cn(serif, 'mt-1 text-2xl text-[var(--grace-gold-light)]')}>
            {inr(suite.singleRate)}{' '}
            <span className="font-sans text-xs text-muted-foreground">/ night</span>
          </p>
        </div>
        <div className="border-l border-border/80 pl-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Double occupancy
          </p>
          <p className={cn(serif, 'mt-1 text-2xl text-[var(--grace-gold-light)]')}>
            {inr(suite.doubleRate)}{' '}
            <span className="font-sans text-xs text-muted-foreground">/ night</span>
          </p>
        </div>
        <p className="col-span-2 border-t border-border/70 pt-2.5 text-xs text-muted-foreground">
          Extra person charge: {inr(EXTRA_PERSON_CHARGE)} / night · Taxes extra
        </p>
      </SpotlightCard>

      <p className="mt-5 max-w-[46ch] text-[15px] leading-7 text-muted-foreground">
        {suite.description}
      </p>

      {/* Interactive photo thumbnails */}
      {gallery.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label={`${suite.name} photos`}>
          {gallery.map((img, photoIdx) => {
            const active = selectedImage === img;
            return (
              <button
                key={img}
                type="button"
                onClick={() => onSelectImage(img)}
                aria-label={`View ${suite.name} photo ${photoIdx + 1}`}
                aria-pressed={active}
                className={cn(
                  'h-14 w-20 overflow-hidden border bg-cover bg-center transition focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none',
                  active
                    ? 'border-[#e4cc96] ring-1 ring-[#e4cc96]'
                    : 'border-white/15 opacity-70 hover:opacity-100',
                )}
                style={{ backgroundImage: `url("${img}")` }}
              />
            );
          })}
        </div>
      )}

      <dl className="mt-7 grid max-w-md grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-6 text-sm">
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

      <div className="mt-9 flex flex-wrap items-center gap-6">
        <Button
          nativeButton={false}
          render={<Link href={`/booking?suite=${encodeURIComponent(suite.name)}`} />}
          className="h-12 w-fit rounded-none border border-primary bg-primary px-8 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
        >
          Request this suite
        </Button>
        <Link
          href={`/rooms/${suite.slug}`}
          className="text-sm text-[#e4cc96] underline decoration-[#c6a15b]/40 underline-offset-[6px] hover:text-[#fffdf8]"
        >
          Suite details
        </Link>
      </div>
    </li>
  );
}

/** One photo stays pinned while the suites scroll past; it changes as each suite reaches the middle. */
export function SuitesShowcase({ suites }: { suites: Suite[] }) {
  const [active, setActive] = useState(0);
  const [selectedBySlug, setSelectedBySlug] = useState<Record<string, string>>({});
  const reduce = useReducedMotion();
  const current = suites[active] ?? suites[0];
  if (!current) return null;

  const getSelectedImage = (suite: Suite) => selectedBySlug[suite.slug] ?? suite.image;

  return (
    <section className="px-[6vw] pb-[clamp(48px,6vw,96px)]">
      <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
        <div aria-hidden className="hidden md:block">
          <div className="sticky top-24 h-[calc(100svh-8rem)] overflow-hidden border border-primary/45 bg-[#120e0b]">
            {suites.map((s, i) => {
              const photo = getSelectedImage(s);
              return (
                <motion.div
                  key={`${s.slug}-${photo}`}
                  initial={false}
                  animate={{
                    opacity: i === active ? 1 : 0,
                    scale: i === active ? 1 : 1.08,
                    clipPath: i === active ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 0% 0%)',
                  }}
                  transition={{ duration: reduce ? 0 : 0.78, ease }}
                  style={{ backgroundImage: `url("${photo}")`, backgroundPosition: s.position }}
                  className="absolute inset-0 bg-cover will-change-[transform,opacity,clip-path]"
                />
              );
            })}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(8_8_8/80%),transparent_48%)]" />
            <span className="absolute top-6 right-6 border border-[#E4CC96]/35 bg-[#080808]/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E4CC96] backdrop-blur-sm">
              0{active + 1} / 0{suites.length}
            </span>
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l border-t border-[#E4CC96]/55" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r border-b border-[#E4CC96]/55" />
            <AnimatePresence mode="wait">
              <motion.div
                key={current.slug}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease }}
                className="absolute right-7 bottom-6 left-7 flex items-end justify-between gap-4"
              >
                <div>
                  <p className={cn(serif, 'text-2xl text-[#fffdf8]')}>{current.name}</p>
                  <p className="mt-1 text-xs text-[#e4cc96]">
                    Single {inr(current.singleRate)} · Double {inr(current.doubleRate)} / night
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ol>
          {suites.map((s, i) => (
            <SuiteItem
              key={s.slug}
              suite={s}
              index={i}
              selectedImage={getSelectedImage(s)}
              onSelectImage={(src) =>
                setSelectedBySlug((prev) => ({ ...prev, [s.slug]: src }))
              }
              onActive={setActive}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
