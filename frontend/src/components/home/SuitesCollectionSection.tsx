'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import { SUITE_STORIES } from './home-data';
import type { SuitesCameraState } from './SuitesLayersScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const SuitesLayersScene3D = dynamic(
  () => import('./SuitesLayersScene3D').then((mod) => mod.SuitesLayersScene3D),
  { ssr: false, loading: () => null },
);

const SUITE_CAMERA_KEYS = [
  { camX: -3.2, camY: 0.15, camZ: 11.4, lookX: -3.2 },
  { camX: 0.2, camY: -0.05, camZ: 5.4, lookX: 0.2 },
  { camX: 3.4, camY: 0.1, camZ: -0.6, lookX: 3.4 },
] as const;

export function SuitesCollectionSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const cameraStateRef = useRef<SuitesCameraState>({
    camX: SUITE_CAMERA_KEYS[0].camX,
    camY: SUITE_CAMERA_KEYS[0].camY,
    camZ: SUITE_CAMERA_KEYS[0].camZ,
    lookX: SUITE_CAMERA_KEYS[0].lookX,
    activeProgress: 0,
  });

  const [activeSuite, setActiveSuite] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  const suiteImages = useMemo(() => SUITE_STORIES.map((s) => s.image), []);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            cameraStateRef.current.activeProgress = p * 2;
            const nextIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            setActiveSuite((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      tl.to(
        cameraStateRef.current,
        {
          ...SUITE_CAMERA_KEYS[1],
          duration: 0.45,
          ease: 'power2.inOut',
        },
        0.1,
      ).to(
        cameraStateRef.current,
        {
          ...SUITE_CAMERA_KEYS[2],
          duration: 0.45,
          ease: 'power2.inOut',
        },
        0.55,
      );
    }, track);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const scrollToSuite = (index: number) => {
    setActiveSuite(index);
    const trigger = triggerRef.current;
    if (trigger) {
      const targetProgress = index === 0 ? 0.08 : index === 1 ? 0.5 : 0.92;
      scrollWithLenis(trigger.start + (trigger.end - trigger.start) * targetProgress, 1.35);
    }
  };

  const currentSuite = SUITE_STORIES[activeSuite];

  if (reducedMotion || webglFailed) {
    return (
      <section
        id="suites"
        className="suite-story bg-[#080808] px-6 py-24 sm:px-12 lg:px-[8vw] lg:py-32"
        aria-labelledby="suite-story-title"
      >
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10">
            <div>
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="Rest, your way" />
              </p>
              <h2
                id="suite-story-title"
                className="mt-4 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl"
              >
                <BlurText text="The suites" />{' '}
                <em className="font-normal text-[#E4CC96]">collection</em>
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <p className="hidden max-w-xs text-xs leading-6 text-[#AAA398] sm:block">
                Three distinct tiers crafted around unhurried rest in Kanpur.
              </p>
              <Link
                href="/suites"
                className="inline-flex items-center gap-2 border border-[#C6A15B]/50 px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
              >
                View all suites <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7">
              <TiltedCard maxTilt={3.5} scaleOnHover={1.01} className="h-full">
                <div className="relative h-full min-h-[380px] overflow-hidden border border-[#C6A15B]/35 bg-[#120e0b] sm:min-h-[480px]">
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url("${currentSuite.image}")` }}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-10">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]">
                      {currentSuite.meta} · From {currentSuite.rate}
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-normal text-[#FFFDF8] sm:text-5xl">
                      {currentSuite.name}
                    </h3>
                    <p className="mt-3 max-w-md text-xs leading-6 text-[#F4F0E8]/75 sm:text-sm">
                      {currentSuite.description}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-6">
                      <Link
                        href={currentSuite.href}
                        className="inline-flex items-center gap-2 border-b border-[#C6A15B]/75 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                      >
                        Explore this suite <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href={`/booking?suite=${encodeURIComponent(currentSuite.name)}`}
                        className="inline-flex items-center gap-2 bg-[#C6A15B] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                      >
                        Book tier
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltedCard>
            </div>

            <div className="grid gap-4 lg:col-span-5">
              {SUITE_STORIES.map((suite, idx) => {
                const isSelected = activeSuite === idx;
                return (
                  <button
                    key={suite.number}
                    type="button"
                    onClick={() => setActiveSuite(idx)}
                    className="group w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
                  >
                    <SpotlightCard
                      spotlightColor="rgba(198, 161, 91, 0.2)"
                      className={`flex items-center gap-4 border p-4 transition-all duration-300 sm:p-5 ${
                        isSelected
                          ? 'border-[#E4CC96]/65 bg-[#16130e]'
                          : 'border-white/10 bg-[#0f0e0c] hover:border-[#C6A15B]/45'
                      }`}
                    >
                      <div
                        className="h-20 w-24 shrink-0 overflow-hidden border border-white/10 bg-cover bg-center"
                        style={{ backgroundImage: `url("${suite.image}")` }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#C6A15B]">
                          {suite.number} · {suite.rate}
                        </span>
                        <p className="mt-1.5 truncate font-heading text-2xl text-[#FFFDF8]">
                          {suite.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-[#AAA398]">{suite.meta}</p>
                      </div>
                    </SpotlightCard>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="suites"
      className="suite-story relative bg-[#080808] text-[#F4F0E8]"
      aria-labelledby="suite-story-title"
    >
      <div ref={trackRef} className="relative h-[180svh] md:h-[240svh]">
        <div
          className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden px-6 py-20 sm:px-12 lg:px-[8vw] lg:py-16"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 30% 50%, rgba(198,161,91,0.09), transparent 72%), #080808',
          }}
        >
          {shouldMount && (
            <SuitesLayersScene3D
              stateRef={cameraStateRef}
              active={isActive}
              images={suiteImages}
              onUnsupported={() => setWebglFailed(true)}
            />
          )}

          {/* Top section header & View all suites CTA */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="Rest, your way" />
              </p>
              <h2
                id="suite-story-title"
                className="mt-2 font-heading text-3xl font-normal leading-none tracking-tight sm:text-5xl lg:text-6xl"
              >
                <BlurText text="The suites" />{' '}
                <em className="font-normal text-[#E4CC96]">collection</em>
              </h2>
            </div>

            <Link
              href="/suites"
              className="inline-flex items-center gap-2 border border-[#C6A15B]/50 bg-[#080808]/85 px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
            >
              View all suites <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Active layered suite story & interactive selector */}
          <div className="relative z-10 mx-auto grid w-full max-w-[1320px] items-end gap-8 lg:grid-cols-12">
            <div className="hidden lg:col-span-6 lg:block" />

            <div className="max-lg:mt-auto lg:col-span-6">
              <div className="border border-[#C6A15B]/35 bg-[#0c0a08]/92 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]">
                    {currentSuite.number} / 03 · {currentSuite.meta}
                  </span>
                  <span className="font-mono text-xs text-[#C6A15B]">
                    From {currentSuite.rate}
                  </span>
                </div>

                <h3 className="mt-3 font-heading text-3xl font-normal text-[#FFFDF8] sm:text-5xl">
                  {currentSuite.name}
                </h3>
                <p className="mt-3 max-w-lg text-xs leading-6 text-[#F4F0E8]/75 sm:text-sm">
                  {currentSuite.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <Link
                    href={currentSuite.href}
                    className="inline-flex items-center gap-2 border-b border-[#C6A15B]/75 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                  >
                    Explore this suite <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/booking?suite=${encodeURIComponent(currentSuite.name)}`}
                    className="inline-flex items-center gap-2 bg-[#C6A15B] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                  >
                    Book tier
                  </Link>
                </div>

                {/* Tier step navigation buttons */}
                <div
                  className="mt-6 grid grid-cols-3 gap-2 border-t border-white/10 pt-5"
                  role="tablist"
                  aria-label="Choose suite tier"
                >
                  {SUITE_STORIES.map((suite, idx) => {
                    const isSelected = activeSuite === idx;
                    return (
                      <button
                        key={suite.number}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => scrollToSuite(idx)}
                        className={`border px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96] ${
                          isSelected
                            ? 'border-[#E4CC96]/70 bg-[#17130d] text-[#FFFDF8]'
                            : 'border-white/10 bg-transparent text-[#AAA398] hover:border-[#C6A15B]/45 hover:text-[#F4F0E8]'
                        }`}
                      >
                        <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#C6A15B]">
                          {suite.number} · {suite.rate}
                        </span>
                        <span className="mt-1 block truncate font-heading text-sm sm:text-base">
                          {suite.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
