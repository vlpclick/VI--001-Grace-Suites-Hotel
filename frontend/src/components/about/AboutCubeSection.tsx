'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, Box, RotateCcw } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNearViewport } from '@/components/home/HomeFlowPrimitives';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { CUBE_FACES } from './about-cube-data';
import { serif } from './about-data';
import type { AboutCubeScrollState } from './AboutCubeScene3D';
import { cn } from '@/lib/utils';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const AboutCubeScene3D = dynamic(
  () => import('./AboutCubeScene3D').then((mod) => mod.AboutCubeScene3D),
  { ssr: false, loading: () => null },
);

/**
 * Editorial 3D GLB showcase on the About page presenting six architectural
 * facets of Grace Suites via scroll-choreographed and draggable Three.js cube.
 */
export function AboutCubeSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef<AboutCubeScrollState>({ scrollProgress: 0 });
  const lockedAtProgressRef = useRef<number | null>(null);

  const [activeFace, setActiveFace] = useState(0);
  const [manualLock, setManualLock] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const { shouldMount, isActive } = useNearViewport(trackRef, {
    disabled: reducedMotion || webglFailed,
  });

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion() || webglFailed) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to(scrollStateRef.current, {
        scrollProgress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (
              self.isActive &&
              lockedAtProgressRef.current !== null &&
              Math.abs(self.progress - lockedAtProgressRef.current) > 0.035
            ) {
              lockedAtProgressRef.current = null;
              setManualLock(false);
            }
          },
        },
      });
    }, track);

    return () => ctx.revert();
  }, [webglFailed]);

  const handleFaceSelect = useCallback((idx: number) => {
    setActiveFace(idx);
  }, []);

  const handleManualFaceClick = (idx: number) => {
    lockedAtProgressRef.current = scrollStateRef.current.scrollProgress;
    setManualLock(true);
    setActiveFace(idx);
  };

  const currentFace = CUBE_FACES[activeFace] ?? CUBE_FACES[0];

  if (reducedMotion || webglFailed) {
    return (
      <section
        aria-labelledby="about-cube-heading"
        className="relative border-y border-[#C6A15B]/35 bg-[#F4F0E8] px-[6vw] py-[clamp(72px,9vw,120px)] text-[#080808]"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#8B6B2E]">
            Six Facets · Architecture & Detail
          </p>
          <h2
            id="about-cube-heading"
            className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight text-[#080808] md:text-5xl')}
          >
            Grace Suites in six views
          </h2>
          <p className="mt-4 max-w-[54ch] text-sm leading-7 text-[#4E473D]">
            Every wing, material finish, and quiet balcony corner photographed as one continuous whole.
          </p>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CUBE_FACES.map((face) => (
              <li
                key={face.id}
                className="overflow-hidden border border-[#C6A15B]/40 bg-[#FAF7F0]"
              >
                <div
                  className="aspect-[4/3] bg-cover bg-center"
                  style={{ backgroundImage: `url("${face.image}")` }}
                  role="img"
                  aria-label={face.title}
                />
                <div className="p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B6B2E]">
                    {face.index} · {face.tag}
                  </p>
                  <h3 className={cn(serif, 'mt-1.5 text-2xl font-normal text-[#080808]')}>
                    {face.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[#4E473D]">{face.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="about-cube-heading"
      className="relative bg-[#F4F0E8] text-[#080808]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#C6A15B]/60 to-transparent"
      />

      <div ref={trackRef} className="relative h-[220vh] md:h-[260vh]">
        <div className="sticky top-0 flex min-h-svh w-full items-center overflow-hidden px-[6vw] py-14 md:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_28%_50%,rgb(198_161_91/16%),transparent_58%)]"
          />

          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* Left column: 3D Cube Stage */}
            <div className="relative flex flex-col items-center">
              <div className="relative h-[320px] w-full sm:h-[400px] lg:h-[460px]">
                {shouldMount ? (
                  <AboutCubeScene3D
                    activeFace={activeFace}
                    isManuallySelected={manualLock}
                    active={isActive}
                    scrollStateRef={scrollStateRef}
                    onFaceSelect={handleFaceSelect}
                    onUnsupported={() => setWebglFailed(true)}
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center">
                    <Box className="size-10 text-[#C6A15B]/60" strokeWidth={1.25} aria-hidden />
                  </div>
                )}

                <div className="pointer-events-none absolute top-2 left-2 border border-[#C6A15B]/40 bg-[#F4F0E8]/85 px-3 py-1.5 backdrop-blur-sm">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#8B6B2E]">
                    Face {currentFace.index} / 06
                  </p>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.22em] text-[#6A6053]">
                <span>Scroll to turn or drag cube freely</span>
                {manualLock ? (
                  <button
                    type="button"
                    onClick={() => setManualLock(false)}
                    className="inline-flex items-center gap-1.5 border border-[#C6A15B]/55 bg-[#FAF7F0] px-2.5 py-1 text-[9px] font-medium tracking-[0.18em] text-[#8B6B2E] transition hover:bg-[#C6A15B] hover:text-[#080808]"
                  >
                    <RotateCcw className="size-3" aria-hidden />
                    Resume scroll sync
                  </button>
                ) : null}
              </div>
            </div>

            {/* Right column: Editorial context + 6 clickable cube faces */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#8B6B2E]">
                Six Facets · Architectural Object
              </p>
              <h2
                id="about-cube-heading"
                className={cn(
                  serif,
                  'mt-3 text-[clamp(32px,4.2vw,52px)] leading-[1.08] font-normal tracking-tight text-[#080808]',
                )}
              >
                Every angle of Grace Suites.
              </h2>

              {/* Active facet editorial card */}
              <div className="mt-6 border border-[#C6A15B]/45 bg-[#FAF7F0]/90 p-5 shadow-[0_14px_40px_rgb(8_8_8/6%)]">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8B6B2E]">
                    {currentFace.index} · {currentFace.tag}
                  </span>
                  <div className="h-1 w-20 overflow-hidden bg-[#E5DEC9]">
                    <div
                      className="h-full bg-[#C6A15B] transition-all duration-300"
                      style={{ width: `${((activeFace + 1) / CUBE_FACES.length) * 100}%` }}
                    />
                  </div>
                </div>
                <h3 className={cn(serif, 'mt-2 text-2xl font-normal text-[#080808] sm:text-3xl')}>
                  {currentFace.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#4E473D]">
                  {currentFace.description}
                </p>
              </div>

              {/* Face selector buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CUBE_FACES.map((face, idx) => {
                  const selected = idx === activeFace;
                  return (
                    <button
                      key={face.id}
                      type="button"
                      onClick={() => handleManualFaceClick(idx)}
                      aria-pressed={selected}
                      className={cn(
                        'group border px-3 py-2.5 text-left transition-all',
                        selected
                          ? 'border-[#080808] bg-[#080808] text-[#F4F0E8]'
                          : 'border-[#C6A15B]/40 bg-[#FAF7F0]/75 text-[#080808] hover:border-[#C6A15B] hover:bg-[#FAF7F0]',
                      )}
                    >
                      <span
                        className={cn(
                          'block font-mono text-[9px] tracking-[0.2em]',
                          selected ? 'text-[#E4CC96]' : 'text-[#8B6B2E]',
                        )}
                      >
                        {face.index}
                      </span>
                      <span className={cn(serif, 'mt-0.5 block truncate text-sm font-normal')}>
                        {face.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center gap-6">
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] underline decoration-[#C6A15B] underline-offset-[6px] transition-colors hover:text-[#8B6B2E]"
                >
                  Open full gallery
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
                <Link
                  href="/suites"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#5B5347] transition-colors hover:text-[#080808]"
                >
                  Compare suites
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#C6A15B]/60 to-transparent"
      />
    </section>
  );
}
