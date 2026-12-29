'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotionFlag } from '@/lib/motion';

/** Subtle architectural gold scroll-progress hairline across public pages. */
export function ScrollChapterRail() {
  const pathname = usePathname() ?? '/';
  const barRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionFlag();
  const isUtilityRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/account') ||
    pathname === '/reset-password' ||
    pathname === '/verify-email';

  useEffect(() => {
    if (isUtilityRoute || reducedMotion) return;
    const bar = barRef.current;
    if (!bar) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        },
      );
    });

    return () => ctx.revert();
  }, [isUtilityRoute, pathname, reducedMotion]);

  if (isUtilityRoute || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#94733B] via-[#E4CC96] to-[#C6A15B] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
