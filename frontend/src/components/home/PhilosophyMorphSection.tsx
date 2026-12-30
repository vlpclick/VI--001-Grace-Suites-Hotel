'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, KeyRound } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShinyText } from '@/components/effects/ShinyText';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import type { PhilosophyKeyState } from './PhilosophyKeyScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const PhilosophyKeyScene3D = dynamic(
  () => import('./PhilosophyKeyScene3D').then((mod) => mod.PhilosophyKeyScene3D),
  { ssr: false, loading: () => null },
);

export function PhilosophyMorphSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const keyStateRef = useRef<PhilosophyKeyState>({
    rotX: 0.14,
    rotY: -0.45,
    rotZ: -0.18,
    scale: 0.92,
    camZ: 10.6,
    glow: 0.38,
  });

  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set('.phil-step-body, .phil-desk-card', {
        autoAlpha: 0,
        y: 24,
      });
      gsap.set('.phil-divider', { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        keyStateRef.current,
        {
          rotX: 0.04,
          rotY: Math.PI * 1.15,
          rotZ: 0.06,
          scale: 1.04,
          camZ: 8.8,
          glow: 0.95,
          duration: 1,
          ease: 'power2.inOut',
        },
        0,
      )
        .to(
          '.phil-divider',
          { scaleX: 1, duration: 0.25, ease: 'power2.inOut' },
          0.08,
        )
        .to(
          '.phil-step-body',
          { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' },
          0.14,
        )
        .to(
          '.phil-desk-card',
          { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' },
          0.32,
        )
        .to({}, { duration: 0.2 });
    }, track);

    return () => ctx.revert();
  }, []);

  if (reducedMotion || webglFailed) {
    return (
      <section
        id="philosophy"
        aria-labelledby="philosophy-title"
        className="relative bg-[#151515] px-6 py-24 text-[#F4F0E8] sm:px-12 lg:px-[8vw] lg:py-32"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-center justify-center">
            <div className="mb-5 grid size-16 place-items-center rounded-full border border-[#C6A15B]/50 bg-[#0d0b09]">
              <KeyRound className="size-7 text-[#E4CC96]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div className="relative aspect-[4/4.2] w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#C6A15B]/55 bg-[#120e0b] shadow-[0_24px_70px_rgb(0_0_0/70%)]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
                role="img"
                aria-label="Grace Suites reception desk in Kanpur"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/20 to-transparent"
              />
              <div className="relative z-10 flex h-full flex-col justify-end p-6">
                <div className="border border-white/15 bg-[#080808]/65 px-4 py-3 backdrop-blur-md">
                  <p className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                    24-Hour Front Desk
                  </p>
                  <p className="mt-1 font-heading text-xl text-[#FFFDF8]">
                    A personal greeting from arrival
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-xl">
            <p className="section-eyebrow text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
              <ShinyText text="A welcome, considered" />
            </p>
            <h2
              id="philosophy-title"
              className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl"
            >
              Arrive as you are.
              <em className="block font-normal text-[#E4CC96]"> Leave feeling restored.</em>
            </h2>
            <span className="my-7 block h-px w-16 bg-[#C6A15B]" aria-hidden="true" />
            <p className="max-w-lg text-[14px] leading-8 text-[#F4F0E8]/75">
              At GRACE SUITES, the best kind of luxury is the kind that lets you exhale. Thoughtful
              spaces, an unhurried atmosphere, and a warm welcome in Kanpur.
            </p>
            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8] no-underline transition-colors hover:text-[#E4CC96]"
            >
              Discover our story <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <span className="mt-10 flex items-center gap-4 font-heading text-lg tracking-[0.1em] text-[#E4CC96]">
              GRACE SUITES{' '}
              <span className="font-sans text-[8px] tracking-[0.22em] text-[#F4F0E8]/45">
                By MVR GRAND HOTEL
              </span>
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-title"
      className="relative bg-[#151515] text-[#F4F0E8]"
    >
      <div ref={trackRef} className="relative h-[160svh] md:h-[200svh]">
        <div
          className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-6 sm:px-12 lg:px-[8vw]"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 28% 50%, rgba(198,161,91,0.1), transparent 70%), #151515',
          }}
        >
          {shouldMount && (
            <PhilosophyKeyScene3D
              stateRef={keyStateRef}
              active={isActive}
              onUnsupported={() => setWebglFailed(true)}
            />
          )}

          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-end gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
            {/* Left column holds visual focus for 3D key + arriving front-desk card */}
            <div className="hidden lg:flex lg:items-end lg:justify-start">
              <div className="phil-desk-card relative ml-auto mt-36 w-full max-w-[300px] overflow-hidden rounded-xl border border-[#C6A15B]/45 bg-[#120e0b] shadow-[0_24px_70px_rgb(0_0_0/75%)]">
                <div
                  className="aspect-[16/10] w-full bg-cover bg-center"
                  style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
                  role="img"
                  aria-label="Grace Suites reception desk in Kanpur"
                />
                <div className="border-t border-white/10 bg-[#0d0b09]/95 px-4 py-3">
                  <p className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                    24-Hour Front Desk
                  </p>
                  <p className="mt-1 font-heading text-lg text-[#FFFDF8]">
                    A personal greeting from arrival
                  </p>
                </div>
              </div>
            </div>

            {/* Right column copy arriving step-by-step on the scrubbed timeline */}
            <div className="max-w-xl max-lg:mt-auto max-lg:pb-8">
              <div className="phil-step-heading">
                <p className="section-eyebrow text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
                  <ShinyText text="A welcome, considered" />
                </p>
                <h2
                  id="philosophy-title"
                  className="mt-4 font-heading text-[clamp(38px,6vw,72px)] font-normal leading-[0.98] tracking-tight"
                >
                  Arrive as you are.
                  <em className="block font-normal text-[#E4CC96]"> Leave feeling restored.</em>
                </h2>
              </div>

              <span
                className="phil-divider my-6 block h-px w-16 origin-left bg-[#C6A15B]"
                aria-hidden="true"
              />

              <div className="phil-step-body">
                <p className="max-w-lg text-[13px] leading-7 text-[#F4F0E8]/75 sm:text-[14px] sm:leading-8">
                  At GRACE SUITES, the best kind of luxury is the kind that lets you exhale.
                  Thoughtful spaces, an unhurried atmosphere, and a warm welcome in Kanpur.
                </p>
                <Link
                  href="/about"
                  className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8] no-underline transition-colors hover:text-[#E4CC96] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4CC96]"
                >
                  Discover our story <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
                <span className="mt-8 flex items-center gap-4 font-heading text-lg tracking-[0.1em] text-[#E4CC96]">
                  GRACE SUITES{' '}
                  <span className="font-sans text-[8px] tracking-[0.22em] text-[#F4F0E8]/45">
                    By MVR GRAND HOTEL
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
