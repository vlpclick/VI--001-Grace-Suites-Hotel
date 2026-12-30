'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { DecryptedText } from '@/components/effects/DecryptedText';
import { Magnet } from '@/components/effects/Magnet';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { SITE_CONFIG } from '@/lib/constants';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import { KANPUR_NODES } from './home-data';
import type { LocationMapState } from './LocationMapScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const LocationMapScene3D = dynamic(
  () => import('./LocationMapScene3D').then((mod) => mod.LocationMapScene3D),
  { ssr: false, loading: () => null },
);

export function LocationSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const mapStateRef = useRef<LocationMapState>({
    route0: 0,
    route1: 0,
    route2: 0,
    activeIndex: 0,
  });

  const [activeNode, setActiveNode] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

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
            const next = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
            mapStateRef.current.activeIndex = next;
            setActiveNode((prev) => (prev === next ? prev : next));
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      tl.to(mapStateRef.current, { route0: 1, duration: 0.32, ease: 'power2.out' }, 0.04)
        .to(mapStateRef.current, { route1: 1, duration: 0.32, ease: 'power2.out' }, 0.34)
        .to(mapStateRef.current, { route2: 1, duration: 0.32, ease: 'power2.out' }, 0.64);
    }, track);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const selectNode = (idx: number) => {
    setActiveNode(idx);
    mapStateRef.current.activeIndex = idx;
    const trigger = triggerRef.current;
    if (trigger) {
      const targetP = idx === 0 ? 0.25 : idx === 1 ? 0.55 : 0.92;
      scrollWithLenis(trigger.start + (trigger.end - trigger.start) * targetP, 1.3);
    }
  };

  if (reducedMotion || webglFailed) {
    return (
      <section
        id="location"
        className="location-section relative grid min-h-[600px] grid-cols-1 items-center gap-10 overflow-hidden bg-[#080808] px-6 py-24 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-[10vw]"
        aria-labelledby="location-title"
      >
        <SpotlightCard
          spotlightColor="rgba(198, 161, 91, 0.16)"
          className="location-mark relative grid min-h-[340px] place-items-center overflow-hidden border border-[#E4CC96]/25 bg-[#0C0B09] p-6 lg:min-h-[390px]"
        >
          <div className="absolute left-5 top-4 z-10 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]">
            <Compass className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
            <DecryptedText text="26.4499° N · 80.3319° E" />
          </div>

          <div className="relative my-6 grid size-48 place-items-center sm:size-56" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border border-dashed border-[#C6A15B]/40" />
            <span className="absolute inset-6 rounded-full border border-[#E4CC96]/30 border-t-[#E4CC96]" />
            <span className="absolute inset-12 rounded-full border border-[#C6A15B]/20" />
            <div className="relative z-10 grid size-12 place-items-center rounded-full border border-[#E4CC96]/60 bg-[#080808]">
              <MapPin className="h-5 w-5 text-[#E4CC96]" />
            </div>
          </div>

          <div className="relative z-10 flex w-full flex-wrap items-center justify-center gap-2">
            {KANPUR_NODES.map((node, idx) => {
              const isSelected = activeNode === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(idx)}
                  className={`border px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] transition-colors ${
                    isSelected
                      ? 'border-[#E4CC96] bg-[#C6A15B]/20 text-[#F4F0E8]'
                      : 'border-[#C6A15B]/25 bg-[#080808]/75 text-[#AAA398] hover:border-[#C6A15B]/60 hover:text-[#F4F0E8]'
                  }`}
                >
                  {node.label} · {node.time}
                </button>
              );
            })}
          </div>
          <p className="relative z-10 mt-3 text-center text-[11px] text-[#F4F0E8]/70">
            {KANPUR_NODES[activeNode].detail}
          </p>
        </SpotlightCard>

        <div className="location-copy max-w-xl">
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="A city worth discovering" />
          </p>
          <h2
            id="location-title"
            className="mt-5 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl"
          >
            <BlurText text="A gracious welcome" />{' '}
            <em className="font-normal text-[#E4CC96]">in Kanpur.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#F4F0E8]/70">
            Make GRACE SUITES your starting point for time well spent in the city—with effortless
            airport, rail, and city-center access.
          </p>
          <div className="mt-7">
            <Magnet padding={30} strength={4}>
              <a
                className="inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                href="https://www.google.com/maps/search/?api=1&query=GRACE+SUITES+by+MVR+Kanpur"
                target="_blank"
                rel="noreferrer"
              >
                Search GRACE SUITES on Maps <ArrowUpRight aria-hidden="true" />
              </a>
            </Magnet>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="location"
      className="location-section relative bg-[#080808] text-[#F4F0E8]"
      aria-labelledby="location-title"
    >
      <div ref={trackRef} className="relative h-[170svh] md:h-[220svh]">
        <div
          className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-6 sm:px-12 lg:px-[8vw]"
          style={{
            background:
              'radial-gradient(ellipse 62% 55% at 28% 50%, rgba(198,161,91,0.11), transparent 72%), #080808',
          }}
        >
          {shouldMount && (
            <LocationMapScene3D
              stateRef={mapStateRef}
              active={isActive}
              onUnsupported={() => setWebglFailed(true)}
            />
          )}

          <div className="relative z-10 mx-auto grid w-full max-w-[1320px] items-end gap-8 lg:grid-cols-12 lg:items-center">
            <div className="hidden lg:col-span-6 lg:flex lg:items-start">
              <div className="inline-flex items-center gap-2 border border-[#E4CC96]/25 bg-[#080808]/92 px-3.5 py-2 text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]">
                <Compass className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
                <DecryptedText text="26.4499° N · 80.3319° E" />
              </div>
            </div>

            <div className="location-copy max-w-xl max-lg:mt-auto max-lg:pb-8 lg:col-span-6">
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="A city worth discovering" />
              </p>
              <h2
                id="location-title"
                className="mt-4 font-heading text-4xl font-normal leading-none tracking-tight sm:text-5xl lg:text-6xl"
              >
                <BlurText text="A gracious welcome" />{' '}
                <em className="font-normal text-[#E4CC96]">in Kanpur.</em>
              </h2>
              <p className="mt-4 max-w-lg text-xs leading-7 text-[#F4F0E8]/70 sm:text-[13px] sm:leading-8">
                Make GRACE SUITES your starting point for time well spent in the city—with
                effortless airport, rail, and city-center access.
              </p>

              {/* Transit route node selector */}
              <div
                className="mt-6 flex flex-wrap gap-2"
                role="tablist"
                aria-label="Kanpur route connections"
              >
                {KANPUR_NODES.map((node, idx) => {
                  const isSelected = activeNode === idx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => selectNode(idx)}
                      className={`border px-3 py-2 text-[9px] uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96] ${
                        isSelected
                          ? 'border-[#E4CC96] bg-[#C6A15B]/20 text-[#F4F0E8]'
                          : 'border-[#C6A15B]/25 bg-[#080808]/75 text-[#AAA398] hover:border-[#C6A15B]/60 hover:text-[#F4F0E8]'
                      }`}
                    >
                      {node.label} · {node.time}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-[#E4CC96]/90">{KANPUR_NODES[activeNode].detail}</p>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <Magnet padding={30} strength={4}>
                  <a
                    className="inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                    href="https://www.google.com/maps/search/?api=1&query=GRACE+SUITES+by+MVR+Kanpur"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Search GRACE SUITES on Maps <ArrowUpRight aria-hidden="true" />
                  </a>
                </Magnet>

                <span className="text-[8px] uppercase tracking-[0.18em] text-[#F4F0E8]/40">
                  {SITE_CONFIG.location} · India
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
