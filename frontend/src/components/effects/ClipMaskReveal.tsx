'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/lib/motion';

export type ClipDirection = 'up' | 'down' | 'center-x' | 'center-box';

interface ClipMaskRevealProps {
  children: ReactNode;
  direction?: ClipDirection;
  className?: string;
  scrub?: boolean;
}

const CLIP_FROM: Record<ClipDirection, string> = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  'center-x': 'inset(0% 50% 0% 50%)',
  'center-box': 'inset(10% 12% 10% 12%)',
};

/** Scrubbed or triggered GSAP clip-path mask reveal with inner zoom settle. */
export function ClipMaskReveal({
  children,
  direction = 'up',
  className = '',
  scrub = false,
}: ClipMaskRevealProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const inner = host.querySelector('.clip-reveal-inner');
      gsap.fromTo(
        host,
        { clipPath: CLIP_FROM[direction] },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: scrub ? undefined : 1.05,
          ease: scrub ? 'none' : 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: host,
            start: scrub ? 'top 92%' : 'top 84%',
            end: scrub ? 'top 38%' : undefined,
            scrub: scrub ? 0.6 : false,
            once: !scrub,
          },
        },
      );

      if (inner) {
        gsap.fromTo(
          inner,
          { scale: 1.14 },
          {
            scale: 1,
            duration: scrub ? undefined : 1.15,
            ease: scrub ? 'none' : 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: host,
              start: scrub ? 'top 92%' : 'top 84%',
              end: scrub ? 'top 35%' : undefined,
              scrub: scrub ? 0.6 : false,
              once: !scrub,
            },
          },
        );
      }
    }, host);

    return () => ctx.revert();
  }, [direction, scrub]);

  return (
    <div ref={hostRef} className={`overflow-hidden ${className}`}>
      <div className="clip-reveal-inner h-full w-full">{children}</div>
    </div>
  );
}
