'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from '@/components/effects/Magnet';
import { ShinyText } from '@/components/effects/ShinyText';
import { SITE_CONFIG } from '@/lib/constants';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import type { ExperienceTwilightState } from './ExperienceTwilightScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const ExperienceTwilightScene3D = dynamic(
  () => import('./ExperienceTwilightScene3D').then((mod) => mod.ExperienceTwilightScene3D),
  { ssr: false, loading: () => null },
);

const ATMOSPHERE_PHASES = ['Daylight', 'Golden Hour', 'Twilight'] as const;

export function ExperienceMorphSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const twilightStateRef = useRef<ExperienceTwilightState>({ twilight: 0 });
  const meterRef = useRef<HTMLSpanElement>(null);

  const [phaseIdx, setPhaseIdx] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set('.exp-step-body, .exp-concierge-pill', {
        autoAlpha: 0,
        y: 22,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (meterRef.current) {
              meterRef.current.style.transform = `scaleX(${p})`;
            }
            const next = p < 0.34 ? 0 : p < 0.7 ? 1 : 2;
            setPhaseIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      tl.to(
        twilightStateRef.current,
        { twilight: 1, duration: 1, ease: 'none' },
        0,
      )
        .to(
          '.exp-step-body',
          { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' },
          0.12,
        )
        .to(
          '.exp-concierge-pill',
          { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' },
          0.36,
        )
        .to({}, { duration: 0.16 });
    }, track);

    return () => ctx.revert();
  }, []);

  if (reducedMotion || webglFailed) {
    return (
      <section
        aria-labelledby="experience-title"
        className="relative bg-[#080808] px-6 py-24 text-[#F4F0E8] sm:px-12 lg:px-[8vw] lg:py-32"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-xl">
            <p className="section-eyebrow text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
              <ShinyText text="More than a place to stay" />
            </p>
            <h2
              id="experience-title"
              className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight text-[#FFFDF8] sm:text-6xl lg:text-7xl"
            >
              Make room for <em className="font-normal text-[#E4CC96]">what matters.</em>
            </h2>
            <p className="mt-6 max-w-md text-[14px] leading-7 text-[#F4F0E8]/75">
              Whether Kanpur is a destination or a welcome pause along the way, let your stay be the
              easy, restorative part of the journey.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Magnet padding={32} strength={4}>
                <Link
                  href="/booking"
                  className="inline-flex h-12 items-center gap-3 bg-[#C6A15B] px-7 text-[10px] font-medium uppercase tracking-[0.18em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                >
                  Reserve your stay <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Magnet>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border-b border-[#C6A15B]/65 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:text-[#FFFDF8]"
              >
                Get in touch <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div className="relative aspect-[4/4.2] w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#C6A15B]/55 bg-[#120e0b] shadow-[0_32px_90px_rgb(0_0_0/75%)]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/gallery/695461274.jpg")' }}
                role="img"
                aria-label="Grace Suites twilight facade in Kanpur"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/95 via-[#080808]/30 to-[#080808]/25"
              />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-7 text-center">
                <div className="size-16 overflow-hidden rounded-full border-2 border-[#E4CC96]/70 bg-[#080808] shadow-xl">
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
                  />
                </div>
                <p className="mt-4 font-heading text-2xl tracking-wide text-[#FFFDF8]">
                  {SITE_CONFIG.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]">
                  <MapPin className="size-3 text-[#C6A15B]" aria-hidden="true" />
                  {SITE_CONFIG.location}
                </p>
                <div className="mt-6 w-full max-w-[260px] border border-white/15 bg-[#080808]/65 px-4 py-3 backdrop-blur-md">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#AAA398]">Welcome back</p>
                  <p className="mt-1 text-xs text-[#F4F0E8]/90">
                    Direct concierge · Best available rate
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="experience-title"
      className="relative bg-[#080808] text-[#F4F0E8]"
    >
      <div ref={trackRef} className="relative h-[155svh] md:h-[195svh]">
        <div
          className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-6 sm:px-12 lg:px-[8vw]"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 72% 48%, rgba(198,161,91,0.12), transparent 72%), #080808',
          }}
        >
          {shouldMount && (
            <ExperienceTwilightScene3D
              stateRef={twilightStateRef}
              active={isActive}
              onUnsupported={() => setWebglFailed(true)}
            />
          )}

          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-end gap-8 lg:grid-cols-12 lg:items-center">
            <div className="max-w-xl max-lg:mt-auto max-lg:pb-8 lg:col-span-6">
              <div className="exp-step-heading">
                <p className="section-eyebrow text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
                  <ShinyText text="More than a place to stay" />
                </p>
                <h2
                  id="experience-title"
                  className="mt-4 font-heading text-[clamp(38px,6vw,72px)] font-normal leading-[0.98] tracking-tight text-[#FFFDF8]"
                >
                  Make room for <em className="font-normal text-[#E4CC96]">what matters.</em>
                </h2>
              </div>

              <div className="exp-step-body">
                <p className="mt-5 max-w-md text-[13px] leading-7 text-[#F4F0E8]/75 sm:text-[14px]">
                  Whether Kanpur is a destination or a welcome pause along the way, let your stay be
                  the easy, restorative part of the journey.
                </p>

                {/* Dusk progress indicator */}
                <div className="mt-6 flex max-w-xs items-center gap-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]">
                    {ATMOSPHERE_PHASES[phaseIdx]}
                  </span>
                  <span className="relative h-px flex-1 overflow-hidden bg-white/15">
                    <span
                      ref={meterRef}
                      className="block h-full w-full origin-left bg-[#E4CC96]"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <Magnet padding={32} strength={4}>
                    <Link
                      href="/booking"
                      className="inline-flex h-12 items-center gap-3 bg-[#C6A15B] px-7 text-[10px] font-medium uppercase tracking-[0.18em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                    >
                      Reserve your stay <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Magnet>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 border-b border-[#C6A15B]/65 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:text-[#FFFDF8]"
                  >
                    Get in touch <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right-column floating concierge overlay card */}
            <div className="hidden lg:col-span-6 lg:flex lg:justify-end">
              <div className="exp-concierge-pill mt-[26rem] w-full max-w-[270px] border border-white/15 bg-[#080808]/92 px-4 py-3.5 text-center">
                <p className="flex items-center justify-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                  <MapPin className="size-3 text-[#C6A15B]" aria-hidden="true" />
                  {SITE_CONFIG.location}
                </p>
                <p className="mt-1.5 font-heading text-lg text-[#FFFDF8]">{SITE_CONFIG.name}</p>
                <p className="mt-1 text-[11px] text-[#AAA398]">
                  Direct concierge · Best available rate
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
