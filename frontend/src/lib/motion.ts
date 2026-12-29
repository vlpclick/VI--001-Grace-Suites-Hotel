'use client';

import { useEffect, useState } from 'react';

/** Shared luxury motion curves & durations across Framer Motion, GSAP, and Three.js. */
export const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;
export const GSAP_EASE = 'power3.out';

export const DURATION = {
  fast: 0.25,
  base: 0.55,
  slow: 0.9,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotionFlag(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}
