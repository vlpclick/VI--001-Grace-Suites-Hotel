'use client';

import { useRef } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CONTACT, serif } from './contact-data';
import { cn } from '@/lib/utils';

/** The map starts as a narrow strip and opens to full width as it scrolls into view. */
export function ContactMap() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 20%'] });
  const inset = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const clip = useMotionTemplate`inset(0% ${inset}% 0% ${inset}%)`;

  const q = encodeURIComponent(CONTACT.mapQuery);

  return (
    <section ref={ref} aria-label="Map" className="py-[clamp(48px,6vw,96px)]">
      <motion.div style={reduce ? undefined : { clipPath: clip }} className="relative h-[62svh] min-h-[380px] bg-card">
        <iframe
          title={`Map showing ${CONTACT.mapQuery}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0 grayscale"
        />
        <div className="absolute bottom-6 left-[6vw] max-w-[calc(100%-12vw)] border border-primary/45 bg-[#120e0b]/95 px-6 py-5 backdrop-blur-sm">
          <p className={cn(serif, 'text-xl text-foreground')}>{CONTACT.address}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]"
          >
            Get directions
          </a>
        </div>
      </motion.div>
    </section>
  );
}
