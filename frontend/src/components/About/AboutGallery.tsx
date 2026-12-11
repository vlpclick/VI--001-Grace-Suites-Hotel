'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { GALLERY, serif } from './about-data';
import { cn } from '@/lib/utils';

const CARD = 70; // card width in vw
const GAP = 3; // gap in vw
const PAD = 6; // side padding in vw

/** Scrolling down moves the photos sideways, like leafing through an album. */
export function AboutGallery() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const n = GALLERY.length;
  const total = PAD * 2 + n * CARD + (n - 1) * GAP;
  const x = useTransform(scrollYProgress, [0, 1], ['0vw', `-${total - 100}vw`]);

  const heading = (
    <h2 className={cn(serif, 'px-[6vw] text-4xl font-normal tracking-tight md:text-5xl')}>
      Around the house
    </h2>
  );

  // Reduced motion: a normal swipeable row, no pinned scrolling
  if (reduce) {
    return (
      <section className="bg-card py-[clamp(72px,9vw,120px)]">
        {heading}
        <ul className="mt-10 flex snap-x gap-4 overflow-x-auto px-[6vw] pb-4">
          {GALLERY.map((g) => (
            <li key={g.label} className="w-[80vw] flex-none snap-start md:w-[46vw]">
              <div
                className="h-[56svh] bg-cover"
                style={{ backgroundImage: `url("${g.image}")`, backgroundPosition: g.position }}
                role="img"
                aria-label={g.label}
              />
              <p className={cn(serif, 'mt-4 text-2xl')}>{g.label}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[320vh] bg-card">
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-10 overflow-hidden">
        {heading}

        <motion.ul style={{ x, paddingInline: `${PAD}vw`, gap: `${GAP}vw` }} className="flex w-max">
          {GALLERY.map((g) => (
            <li key={g.label} style={{ width: `${CARD}vw` }} className="flex-none">
              <div
                role="img"
                aria-label={g.label}
                className="h-[52svh] bg-cover"
                style={{ backgroundImage: `url("${g.image}")`, backgroundPosition: g.position }}
              />
              <p className={cn(serif, 'mt-4 text-2xl')}>{g.label}</p>
            </li>
          ))}
        </motion.ul>

        {/* Progress through the album */}
        <div aria-hidden className="absolute right-[6vw] bottom-8 left-[6vw] h-px bg-border">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-primary" />
        </div>
      </div>
    </section>
  );
}
