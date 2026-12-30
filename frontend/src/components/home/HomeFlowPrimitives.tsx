'use client';

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type SurfaceTone = 'obsidian' | 'charcoal' | 'cream' | 'paper' | 'lanterns';

const TONE_HEX: Record<SurfaceTone, string> = {
  obsidian: '#080808',
  charcoal: '#151515',
  cream: '#F4F0E8',
  paper: '#F5F2EB',
  lanterns: '#F4F0E9',
};

/**
 * Tracks whether a section is near/inside the viewport so heavy WebGL contexts
 * are mounted on demand and cleanly disposed once scrolled far offscreen.
 */
export function useNearViewport(
  ref: RefObject<HTMLElement | null>,
  {
    mountMargin = '1200px 0px',
    activeMargin = '250px 0px',
    disabled = false,
  }: { mountMargin?: string; activeMargin?: string; disabled?: boolean } = {},
) {
  const [shouldMount, setShouldMount] = useState(false);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) {
      setShouldMount(false);
      setIsActive(false);
      return;
    }

    const mountObserver = new IntersectionObserver(
      ([entry]) => setShouldMount(entry.isIntersecting),
      { rootMargin: mountMargin },
    );
    const activeObserver = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: activeMargin },
    );

    mountObserver.observe(el);
    activeObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [activeMargin, disabled, mountMargin, ref]);

  return { shouldMount, isActive };
}

/**
 * Architectural seam between consecutive home sections:
 * - Dark-to-dark blends gently without grey banding.
 * - Dark-to-cream transitions with a crisp, warm antique-gold hairline divider instead of muddy grey gradients.
 */
export function SectionBridge({
  from,
  to,
  heightClass = 'h-12 sm:h-16',
}: {
  from: SurfaceTone;
  to: SurfaceTone;
  heightClass?: string;
}) {
  const isDarkTone = (tone: SurfaceTone) => tone === 'obsidian' || tone === 'charcoal';

  if (isDarkTone(from) && isDarkTone(to)) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none relative z-10 w-full ${heightClass}`}
        style={{
          background: `linear-gradient(180deg, ${TONE_HEX[from]} 0%, ${TONE_HEX[to]} 100%)`,
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-20 h-px w-full bg-gradient-to-r from-transparent via-[#C6A15B]/55 to-transparent"
    />
  );
}

/**
 * Continuous 1px warm gold spine running down the home journey using transform-only updates.
 */
export function HomeGoldThread() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const track = trackRef.current;
    const fill = fillRef.current;
    const tip = tipRef.current;
    if (!track || !fill || !tip) return;

    gsap.registerPlugin(ScrollTrigger);

    let trackHeight = track.clientHeight || 1;
    const ro = new ResizeObserver(() => {
      trackHeight = track.clientHeight || 1;
    });
    ro.observe(track);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          fill.style.transform = `scaleY(${p})`;
          tip.style.transform = `translate3d(-50%, ${p * trackHeight}px, 0)`;
          tip.style.opacity = p > 0.01 && p < 0.99 ? '1' : '0';
        },
      });
    });

    return () => {
      ro.disconnect();
      ctx.revert();
    };
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-16 left-4 z-[35] hidden w-px sm:block lg:left-7"
    >
      <div className="h-full w-full bg-[#C6A15B]/15" />
      <div
        ref={fillRef}
        className="absolute inset-0 origin-top bg-gradient-to-b from-[#E4CC96]/85 via-[#C6A15B] to-[#E4CC96] will-change-transform"
        style={{ transform: 'scaleY(0)' }}
      />
      <span
        ref={tipRef}
        className="absolute left-0 top-0 -mt-1 size-2 rounded-full border border-[#E4CC96] bg-[#C6A15B] opacity-0 shadow-[0_0_12px_rgba(228,204,150,0.85)] will-change-transform"
      />
    </div>
  );
}
