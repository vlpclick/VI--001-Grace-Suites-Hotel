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

const SUITE_SHORT_LABELS: Readonly<Record<string, string>> = {
  '01': 'Premium',
  '02': 'Exec. Suite',
  '03': 'MVR Suite',
};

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
  const [isDesktop, setIsDesktop] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  const suiteImages = useMemo(() => SUITE_STORIES.map((s) => s.image), []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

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
          className="sticky top-0 flex h-[100svh] flex-col justify-between gap-3 overflow-hidden px-4 pt-14 pb-4 sm:gap-4 sm:px-10 sm:pt-20 sm:pb-8 lg:gap-0 lg:px-[8vw] lg:py-16"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 30% 50%, rgba(198,161,91,0.09), transparent 72%), #080808',
          }}
        >
          {shouldMount && isDesktop && (
            <div className="pointer-events-none absolute inset-0 hidden lg:block">
              <SuitesLayersScene3D
                stateRef={cameraStateRef}
                active={isActive}
                images={suiteImages}
                onUnsupported={() => setWebglFailed(true)}
              />
            </div>
          )}

          {/* Top section header & View all suites CTA */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] shrink-0 flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="Rest, your way" />
              </p>
              <h2
                id="suite-story-title"
                className="mt-1.5 font-heading text-[28px] font-normal leading-none tracking-tight sm:mt-2 sm:text-5xl lg:text-6xl"
              >
                <BlurText text="The suites" />{' '}
                <em className="font-normal text-[#E4CC96]">collection</em>
              </h2>
            </div>

            <Link
              href="/suites"
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#C6A15B]/50 bg-[#080808]/85 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-[#E4CC96] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[10px] sm:tracking-[0.18em]"
            >
              <span className="sm:hidden">All suites</span>
              <span className="hidden sm:inline">View all suites</span>
              <ArrowUpRight className="size-3 sm:size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile & tablet unobstructed suite photo stage */}
          <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[680px] flex-1 items-center lg:hidden">
            <div
              className="relative aspect-[4/3] max-h-full min-h-[168px] w-full overflow-hidden border border-[#C6A15B]/45 bg-[#120e0b] shadow-[0_18px_45px_rgba(0,0,0,0.55)] sm:aspect-[3/2]"
              role="img"
              aria-label={`${currentSuite.name} suite interior`}
            >
              {SUITE_STORIES.map((suite, idx) => {
                const isSelected = activeSuite === idx;
                return (
                  <div
                    key={suite.number}
                    className={`absolute inset-0 bg-cover bg-center transition-[opacity,transform] duration-500 ease-out ${
                      isSelected ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                    }`}
                    style={{ backgroundImage: `url("${suite.image}")` }}
                    aria-hidden="true"
                  />
                );
              })}
              <div
                className="pointer-events-none absolute inset-1.5 border border-[#E4CC96]/25"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Active layered suite story & interactive selector */}
          <div className="relative z-10 mx-auto grid w-full max-w-[1320px] shrink-0 items-end gap-8 lg:grid-cols-12">
            <div className="hidden lg:col-span-6 lg:block" />

            <div className="lg:col-span-6">
              <div className="border border-[#C6A15B]/35 bg-[#0c0a08] p-4 sm:p-8 lg:bg-[#0c0a08]/92">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#E4CC96] sm:text-[10px] sm:tracking-[0.22em]">
                    {currentSuite.number} / 03 · {currentSuite.meta}
                  </span>
                  <span className="whitespace-nowrap font-mono text-[11px] text-[#C6A15B] sm:text-xs">
                    From {currentSuite.rate}
                  </span>
                </div>

                <h3 className="mt-2 font-heading text-2xl font-normal leading-tight text-[#FFFDF8] sm:mt-3 sm:text-5xl">
                  {currentSuite.name}
                </h3>
                <p className="mt-2 line-clamp-2 max-w-lg text-xs leading-5 text-[#F4F0E8]/75 sm:mt-3 sm:line-clamp-none sm:text-sm sm:leading-6">
                  {currentSuite.description}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-4 sm:mt-6 sm:gap-6">
                  <Link
                    href={currentSuite.href}
                    className="inline-flex items-center gap-2 border-b border-[#C6A15B]/75 pb-1 text-[10px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96] sm:pb-1.5 sm:tracking-[0.18em]"
                  >
                    Explore this suite <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/booking?suite=${encodeURIComponent(currentSuite.name)}`}
                    className="inline-flex items-center gap-2 bg-[#C6A15B] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96] sm:px-5 sm:py-2.5"
                  >
                    Book tier
                  </Link>
                </div>

                {/* Tier step navigation buttons */}
                <div
                  className="mt-3.5 grid grid-cols-3 gap-1.5 border-t border-white/10 pt-3.5 sm:mt-6 sm:gap-2 sm:pt-5"
                  role="tablist"
                  aria-label="Choose suite tier"
                >
                  {SUITE_STORIES.map((suite, idx) => {
                    const isSelected = activeSuite === idx;
                    const compactRate = suite.rate.replace(/\s*\/\s*night$/i, '');
                    const shortLabel = SUITE_SHORT_LABELS[suite.number] ?? suite.name;
                    return (
                      <button
                        key={suite.number}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => scrollToSuite(idx)}
                        className={`min-w-0 border px-2 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96] sm:px-3 sm:py-2.5 ${
                          isSelected
                            ? 'border-[#E4CC96]/70 bg-[#17130d] text-[#FFFDF8]'
                            : 'border-white/10 bg-transparent text-[#AAA398] hover:border-[#C6A15B]/45 hover:text-[#F4F0E8]'
                        }`}
                      >
                        <span className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-[#C6A15B] sm:tracking-[0.18em]">
                          <span className="sm:hidden">
                            {suite.number} · {compactRate}
                          </span>
                          <span className="hidden sm:inline">
                            {suite.number} · {suite.rate}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate font-heading text-xs sm:mt-1 sm:text-base">
                          <span className="sm:hidden">{shortLabel}</span>
                          <span className="hidden sm:inline">{suite.name}</span>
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
