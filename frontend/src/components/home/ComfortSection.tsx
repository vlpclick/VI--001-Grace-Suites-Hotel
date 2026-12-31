'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import { COMFORT_MOMENTS } from './home-data';
import type { ComfortShuttersState } from './ComfortShuttersScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const ComfortShuttersScene3D = dynamic(
  () => import('./ComfortShuttersScene3D').then((mod) => mod.ComfortShuttersScene3D),
  { ssr: false, loading: () => null },
);

export function ComfortSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressLineRef = useRef<HTMLSpanElement>(null);
  const shutterStateRef = useRef<ComfortShuttersState>({ shutterProgress: 0 });

  const [activeComfort, setActiveComfort] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  const comfortImages = useMemo(() => COMFORT_MOMENTS.map((item) => item.image), []);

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
            if (progressLineRef.current) {
              progressLineRef.current.style.transform = `scaleY(${p})`;
            }
            const nextIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            setActiveComfort((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      tl.to(
        shutterStateRef.current,
        { shutterProgress: 1, duration: 0.42, ease: 'power2.inOut' },
        0.1,
      ).to(
        shutterStateRef.current,
        { shutterProgress: 2, duration: 0.42, ease: 'power2.inOut' },
        0.54,
      );
    }, track);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const selectComfort = (index: number) => {
    setActiveComfort(index);
    shutterStateRef.current.shutterProgress = index;
    const trigger = triggerRef.current;
    if (trigger) {
      const targetProgress = index === 0 ? 0.06 : index === 1 ? 0.5 : 0.94;
      scrollWithLenis(trigger.start + (trigger.end - trigger.start) * targetProgress, 1.3);
    }
  };

  if (reducedMotion || webglFailed) {
    return (
      <section
        className="comfort-section grid grid-cols-1 items-center gap-10 bg-[#F4F0E8] px-6 py-24 text-[#080808] md:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[9vw] lg:py-36"
        aria-labelledby="comfort-title"
      >
        <div className="comfort-copy max-w-xl">
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">
            The art of comfort
          </p>
          <h2
            id="comfort-title"
            className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl"
          >
            <BlurText text="Made for the moments" />{' '}
            <em className="font-normal text-[#94733B]">in between.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#57534B]">
            A good stay is more than a place to sleep. It is room to slow down, thoughtful details,
            and the ease of feeling looked after.
          </p>
          <ul className="comfort-list mt-8 grid list-none gap-0 border-b border-[#080808]/15 p-0">
            {COMFORT_MOMENTS.map((item, idx) => {
              const isSelected = activeComfort === idx;
              return (
                <li key={item.index} className="border-t border-[#080808]/15">
                  <button
                    type="button"
                    onClick={() => setActiveComfort(idx)}
                    className="group w-full py-4 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#94733B]"
                  >
                    <span className="flex items-center gap-4 font-heading text-lg text-[#34312C] group-hover:text-[#080808]">
                      <span className="font-sans text-[8px] font-semibold tracking-[0.15em] text-[#94733B]">
                        {item.index}
                      </span>
                      {item.title}
                    </span>
                    {isSelected && (
                      <p className="mt-2 pl-7 text-xs leading-6 text-[#57534B]">{item.note}</p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <TiltedCard maxTilt={5} scaleOnHover={1.01}>
          <div className="relative min-h-[360px] overflow-hidden border border-[#94733B]/25 bg-[#151515] sm:min-h-[480px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${COMFORT_MOMENTS[activeComfort].image}")` }}
              role="img"
              aria-label={COMFORT_MOMENTS[activeComfort].alt}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#080808]/80 via-[#080808]/35 to-transparent px-5 py-4 text-[#F4F0E8]">
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                {COMFORT_MOMENTS[activeComfort].index} · {COMFORT_MOMENTS[activeComfort].title}
              </span>
              <span className="font-sans text-[8px] tracking-[0.18em] text-[#F4F0E8]/60">
                0{activeComfort + 1} / 03
              </span>
            </div>
          </div>
        </TiltedCard>
      </section>
    );
  }

  return (
    <section
      className="comfort-section relative bg-[#F4F0E8] text-[#080808]"
      aria-labelledby="comfort-title"
    >
      <div ref={trackRef} className="relative h-[170svh] md:h-[220svh]">
        <div
          className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-4 pt-14 pb-4 sm:px-10 sm:py-12 lg:px-[8vw]"
          style={{
            background:
              'radial-gradient(ellipse 60% 60% at 72% 50%, rgba(198,161,91,0.12), transparent 72%), #F4F0E8',
          }}
        >
          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1320px] flex-col justify-center gap-4 sm:gap-6 lg:grid lg:h-auto lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Heading copy: stays strictly above the shutter stage on mobile and left on desktop */}
            <div className="comfort-copy max-w-xl shrink-0 lg:col-span-6 lg:col-start-1 lg:row-start-1">
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">
                The art of comfort
              </p>
              <h2
                id="comfort-title"
                className="mt-2 font-heading text-3xl font-normal leading-[0.98] tracking-tight sm:mt-4 sm:text-5xl lg:text-6xl"
              >
                <BlurText text="Made for the moments" />{' '}
                <em className="font-normal text-[#94733B]">in between.</em>
              </h2>
              <p className="mt-2 max-w-lg text-xs leading-5 text-[#57534B] sm:mt-4 sm:text-[13px] sm:leading-8">
                A good stay is more than a place to sleep. It is room to slow down, thoughtful
                details, and the ease of feeling looked after.
              </p>

              {/* Desktop inline moments list */}
              <div className="relative mt-6 hidden pl-4 lg:block">
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-px bg-[#080808]/12"
                />
                <span
                  ref={progressLineRef}
                  aria-hidden="true"
                  className="comfort-progress-fill absolute bottom-0 left-0 top-0 w-px origin-top bg-[#94733B]"
                  style={{ transform: 'scaleY(0)' }}
                />
                <ul className="comfort-list grid list-none gap-0 border-b border-[#080808]/15 p-0">
                  {COMFORT_MOMENTS.map((item, idx) => {
                    const isSelected = activeComfort === idx;
                    return (
                      <li key={item.index} className="border-t border-[#080808]/15">
                        <button
                          type="button"
                          onClick={() => selectComfort(idx)}
                          aria-pressed={isSelected}
                          className="group w-full py-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#94733B]"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="flex items-center gap-4 font-heading text-lg text-[#34312C] transition-colors group-hover:text-[#080808]">
                              <span
                                className={`font-sans text-[8px] tracking-[0.15em] transition-colors ${
                                  isSelected
                                    ? 'font-semibold text-[#94733B]'
                                    : 'text-[#94733B]/70'
                                }`}
                              >
                                {item.index}
                              </span>
                              {item.title}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`h-px bg-[#C6A15B] transition-all duration-500 ${
                                isSelected
                                  ? 'w-10 opacity-100'
                                  : 'w-0 opacity-0 group-hover:w-6 group-hover:opacity-60'
                              }`}
                            />
                          </div>
                          <p
                            className={`overflow-hidden pl-7 text-xs leading-6 text-[#57534B] transition-all duration-500 ${
                              isSelected ? 'mt-2 max-h-20 opacity-100' : 'max-h-0 opacity-0'
                            }`}
                          >
                            {item.note}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Dedicated unobstructed 3D rotating shutter stage */}
            <div className="-mx-4 flex shrink-0 flex-col items-center justify-center sm:mx-0 lg:col-span-6 lg:col-start-7 lg:row-start-1">
              <div className="relative aspect-[1.38/1] max-h-[42svh] w-full sm:max-w-[600px] lg:aspect-auto lg:h-[460px] lg:max-h-none lg:max-w-none">
                {shouldMount && (
                  <ComfortShuttersScene3D
                    stateRef={shutterStateRef}
                    active={isActive}
                    images={comfortImages}
                    onUnsupported={() => setWebglFailed(true)}
                  />
                )}
              </div>
              <div className="mt-2 hidden items-center gap-3 border border-[#94733B]/35 bg-[#F4F0E8] px-4 py-2 text-[9px] uppercase tracking-[0.22em] text-[#57534B] lg:inline-flex">
                <span className="font-mono text-[#94733B]">
                  {COMFORT_MOMENTS[activeComfort].index} / 03
                </span>
                <span>·</span>
                <span>{COMFORT_MOMENTS[activeComfort].title}</span>
              </div>
            </div>

            {/* Mobile & tablet moments list seated cleanly beneath the shutter stage */}
            <div className="shrink-0 bg-[#F4F0E8] lg:hidden">
              <ul className="comfort-list grid list-none gap-0 border-b border-[#080808]/15 p-0">
                {COMFORT_MOMENTS.map((item, idx) => {
                  const isSelected = activeComfort === idx;
                  return (
                    <li key={item.index} className="border-t border-[#080808]/15">
                      <button
                        type="button"
                        onClick={() => selectComfort(idx)}
                        aria-pressed={isSelected}
                        className="group w-full py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#94733B]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-3 font-heading text-base text-[#34312C] transition-colors group-hover:text-[#080808]">
                            <span
                              className={`font-sans text-[8px] tracking-[0.15em] transition-colors ${
                                isSelected
                                  ? 'font-semibold text-[#94733B]'
                                  : 'text-[#94733B]/70'
                              }`}
                            >
                              {item.index}
                            </span>
                            {item.title}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`h-px shrink-0 bg-[#C6A15B] transition-all duration-500 ${
                              isSelected ? 'w-7 opacity-100' : 'w-0 opacity-0'
                            }`}
                          />
                        </div>
                        <p
                          className={`overflow-hidden pl-6 text-xs leading-5 text-[#57534B] transition-all duration-500 ${
                            isSelected ? 'mt-1 max-h-16 opacity-100' : 'max-h-0 opacity-0'
                          }`}
                        >
                          {item.note}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
