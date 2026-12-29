'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { useReducedMotionFlag } from '@/lib/motion';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type TransitionVariant =
  | 'columns'
  | 'split-doors'
  | 'iris'
  | 'editorial-wipe'
  | 'shutter-grid'
  | 'blinds'
  | 'diagonal-sweep'
  | 'aperture-gate'
  | 'keycard-scan'
  | 'brass-curtain';

interface TransitionConfig {
  variant: TransitionVariant;
  eyebrow: string;
  title: string;
}

function getTransitionConfig(pathname: string): TransitionConfig | null {
  if (pathname === '/') {
    // Home runs its dedicated vertical photo-reel HeroPreloader + elastic typography reveal
    return null;
  }
  if (pathname === '/suites') {
    return { variant: 'split-doors', eyebrow: 'Collection', title: 'Our Suites' };
  }
  if (pathname.startsWith('/rooms/')) {
    return { variant: 'iris', eyebrow: 'Suite Sanctuary', title: 'Inside the Room' };
  }
  if (pathname === '/about') {
    return { variant: 'editorial-wipe', eyebrow: 'Heritage', title: 'Our Story' };
  }
  if (pathname === '/gallery') {
    return { variant: 'shutter-grid', eyebrow: 'Visual Journal', title: 'Gallery' };
  }
  if (pathname === '/amenities') {
    return { variant: 'blinds', eyebrow: 'Hospitality', title: 'Amenities' };
  }
  if (pathname === '/dining') {
    return { variant: 'diagonal-sweep', eyebrow: 'Culinary', title: 'Dining' };
  }
  if (pathname === '/contact') {
    return { variant: 'aperture-gate', eyebrow: 'Concierge', title: 'Contact' };
  }
  if (pathname === '/reservation') {
    return { variant: 'keycard-scan', eyebrow: 'Guest Portal', title: 'My Reservation' };
  }
  if (pathname === '/booking') {
    return { variant: 'brass-curtain', eyebrow: 'Direct Reservation', title: 'Book Your Stay' };
  }
  return null;
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const reducedMotion = useReducedMotionFlag();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const config = getTransitionConfig(pathname);
  const variant = config?.variant ?? null;

  useIsomorphicLayoutEffect(() => {
    if (!variant || reducedMotion) {
      setDone(true);
      return;
    }

    const overlay = overlayRef.current;
    if (!overlay) return;

    setDone(false);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      const badge = overlay.querySelector('.pt-badge');
      if (badge) {
        tl.fromTo(
          badge,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: -10, duration: 0.28, ease: 'power2.in' },
          0.14,
        );
      }

      switch (variant) {
        case 'columns': {
          tl.to(
            '.pt-col',
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 0.7,
              stagger: 0.055,
              ease: 'power4.inOut',
            },
            0.12,
          );
          break;
        }
        case 'split-doors': {
          tl.to(
            '.pt-door-left',
            { xPercent: -102, duration: 0.82, ease: 'power4.inOut' },
            0.15,
          ).to(
            '.pt-door-right',
            { xPercent: 102, duration: 0.82, ease: 'power4.inOut' },
            0.15,
          );
          break;
        }
        case 'iris': {
          tl.fromTo(
            '.pt-iris-veil',
            { clipPath: 'circle(150% at 50% 50%)' },
            { clipPath: 'circle(0% at 50% 50%)', duration: 0.85, ease: 'power3.inOut' },
            0.12,
          ).fromTo(
            '.pt-iris-ring',
            { scale: 1.35, autoAlpha: 0.75 },
            { scale: 0.15, autoAlpha: 0, duration: 0.82, ease: 'power3.inOut' },
            0.12,
          );
          break;
        }
        case 'editorial-wipe': {
          tl.to(
            '.pt-wipe-panel',
            { xPercent: 102, duration: 0.8, ease: 'power4.inOut' },
            0.14,
          );
          break;
        }
        case 'shutter-grid': {
          tl.to(
            '.pt-tile',
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 0.5,
              stagger: { amount: 0.36, from: 'center', grid: [3, 4] },
              ease: 'power3.inOut',
            },
            0.12,
          );
          break;
        }
        case 'blinds': {
          tl.to(
            '.pt-blind',
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 0.58,
              stagger: 0.055,
              ease: 'power3.inOut',
            },
            0.12,
          );
          break;
        }
        case 'diagonal-sweep': {
          tl.to(
            '.pt-diagonal-panel',
            { xPercent: -115, duration: 0.82, ease: 'power4.inOut' },
            0.14,
          );
          break;
        }
        case 'aperture-gate': {
          tl.to(
            '.pt-gate-top',
            { yPercent: -102, duration: 0.8, ease: 'power4.inOut' },
            0.14,
          ).to(
            '.pt-gate-bottom',
            { yPercent: 102, duration: 0.8, ease: 'power4.inOut' },
            0.14,
          );
          break;
        }
        case 'keycard-scan': {
          tl.fromTo(
            '.pt-keycard-line',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.28, ease: 'power2.out' },
            0.05,
          ).to(
            '.pt-keycard-panel',
            { xPercent: 102, duration: 0.68, ease: 'power4.inOut' },
            0.28,
          );
          break;
        }
        case 'brass-curtain': {
          tl.to(
            '.pt-brass-layer',
            {
              yPercent: -102,
              duration: 0.72,
              stagger: { each: 0.09, from: 'end' },
              ease: 'power4.inOut',
            },
            0.12,
          );
          break;
        }
      }
    }, overlay);

    return () => ctx.revert();
  }, [pathname, reducedMotion, variant]);

  return (
    <>
      {config && !reducedMotion && !done && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
        >
          {config.variant === 'columns' && (
            <div className="flex h-full w-full">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="pt-col h-full flex-1 border-b-2 border-[#C6A15B]/75 border-r border-r-[#E4CC96]/10 bg-[#080808] last:border-r-0"
                />
              ))}
            </div>
          )}

          {config.variant === 'split-doors' && (
            <div className="flex h-full w-full">
              <div className="pt-door-left h-full w-1/2 border-r border-[#C6A15B]/70 bg-[#080808]" />
              <div className="pt-door-right h-full w-1/2 border-l border-[#C6A15B]/70 bg-[#080808]" />
            </div>
          )}

          {config.variant === 'iris' && (
            <>
              <div className="pt-iris-veil absolute inset-0 bg-[#080808]" />
              <div className="pt-iris-ring absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C6A15B]/80" />
            </>
          )}

          {config.variant === 'editorial-wipe' && (
            <div className="pt-wipe-panel absolute inset-0 border-l-2 border-[#C6A15B] bg-[#080808]" />
          )}

          {config.variant === 'shutter-grid' && (
            <div className="grid h-full w-full grid-cols-4 grid-rows-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="pt-tile border border-[#C6A15B]/15 bg-[#080808]"
                />
              ))}
            </div>
          )}

          {config.variant === 'blinds' && (
            <div className="flex h-full w-full flex-col">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="pt-blind w-full flex-1 border-b border-[#C6A15B]/30 bg-[#080808]"
                />
              ))}
            </div>
          )}

          {config.variant === 'diagonal-sweep' && (
            <div className="pt-diagonal-panel absolute inset-y-0 -inset-x-[18vw] -skew-x-12 border-r-2 border-[#C6A15B] bg-[#080808]" />
          )}

          {config.variant === 'aperture-gate' && (
            <div className="flex h-full w-full flex-col">
              <div className="pt-gate-top h-1/2 w-full border-b border-[#C6A15B]/70 bg-[#080808]" />
              <div className="pt-gate-bottom h-1/2 w-full border-t border-[#C6A15B]/70 bg-[#080808]" />
            </div>
          )}

          {config.variant === 'keycard-scan' && (
            <div className="pt-keycard-panel absolute inset-0 border-l-2 border-[#C6A15B] bg-[#080808]">
              <div className="pt-keycard-line absolute top-1/2 left-0 h-px w-full origin-left bg-gradient-to-r from-transparent via-[#E4CC96] to-[#C6A15B]" />
            </div>
          )}

          {config.variant === 'brass-curtain' && (
            <>
              <div className="pt-brass-layer absolute inset-0 bg-[#C6A15B]" />
              <div className="pt-brass-layer absolute inset-0 border-b-2 border-[#E4CC96] bg-[#080808]" />
            </>
          )}

          <div className="pt-badge absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
              {config.eyebrow}
            </p>
            <p className="mt-2 font-heading text-2xl font-normal uppercase tracking-[0.14em] text-[#F4F0E8] sm:text-3xl">
              {config.title}
            </p>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
