'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { BlurText } from '@/components/effects/BlurText';
import { LightRays } from '@/components/effects/LightRays';
import { Magnet } from '@/components/effects/Magnet';
import { ScrollVelocity } from '@/components/effects/ScrollVelocity';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { GSAP_EASE, prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
  type Suite,
} from './suites-data';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function SuitesHero({ suites }: { suites: Suite[] }) {
  const heroRef = useRef<HTMLElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const reducedMotion = useReducedMotionFlag();
  const activeSuite = suites[selectedIndex] ?? suites[0];

  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.suites-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: GSAP_EASE,
        clearProps: 'transform,opacity',
      });
    }, el);
    return () => ctx.revert();
  }, []);

  if (!activeSuite) return null;

  return (
    <section
      ref={heroRef}
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#080808] pt-28 pb-10 sm:pt-32"
    >
      {/* Ambient dusk texture & golden radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center opacity-[0.16]"
        style={{ backgroundImage: `url("${activeSuite.image}")` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_30%,rgba(198,161,91,0.14),transparent_60%),linear-gradient(180deg,rgba(8,8,8,0.72)_0%,#080808_100%)]"
      />
      <LightRays color="rgba(228, 204, 150, 0.12)" />

      <div className="relative z-10 mx-auto max-w-6xl px-[6vw]">
        <div className="grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
          {/* Left column: Headline, policy strip & full-title suite selector */}
          <div>
            <p className="suites-hero-stagger text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
              <ShinyText text="Grace Suites · Room Tariff & Sanctuary" />
            </p>
            <h1
              className={cn(
                serif,
                'suites-hero-stagger mt-4 text-[clamp(46px,6.5vw,84px)] leading-[0.98] font-normal tracking-tight text-[#FFFDF8]',
              )}
            >
              <BlurText text="Choose your" />{' '}
              <em className="font-normal text-[#E4CC96]">suite.</em>
            </h1>
            <p className="suites-hero-stagger mt-5 max-w-[48ch] text-[15px] leading-7 text-[#AAA398]">
              Three thoughtfully proportioned room tiers built around quiet rest, calm daylight
              work corners, and unhurried mornings in Kanpur.
            </p>

            {/* Policy bar */}
            <div className="suites-hero-stagger mt-7 flex flex-wrap gap-x-7 gap-y-2 border-y border-[#C6A15B]/25 py-3 text-xs tracking-[0.05em] text-[#d8d2c6]">
              <span>
                Check-in <strong className="font-medium text-[#fffdf8]">{CHECK_IN_DISPLAY}</strong>
              </span>
              <span>
                Check-out <strong className="font-medium text-[#fffdf8]">{CHECK_OUT_DISPLAY}</strong>
              </span>
              <span>
                Extra person{' '}
                <strong className="font-medium text-[#E4CC96]">
                  {inr(EXTRA_PERSON_CHARGE)} / night
                </strong>
              </span>
            </div>

            {/* Interactive tier list — zero truncation */}
            <nav aria-label="Suites collection" className="suites-hero-stagger mt-7 grid gap-2.5">
              {suites.map((suite, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <SpotlightCard
                    key={suite.slug}
                    spotlightColor="rgba(198, 161, 91, 0.2)"
                    className={cn(
                      'border transition-colors duration-300',
                      isActive
                        ? 'border-[#E4CC96]/70 bg-[#15120d]'
                        : 'border-white/10 bg-[#0d0c0a]/85 hover:border-[#C6A15B]/45',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap sm:px-5">
                      <button
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onFocus={() => setSelectedIndex(idx)}
                        onClick={() => {
                          setSelectedIndex(idx);
                          scrollWithLenis(`#${suite.slug}`);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
                      >
                        <span
                          className={cn(
                            'font-mono text-[10px] tracking-[0.2em]',
                            isActive ? 'text-[#E4CC96]' : 'text-[#94733B]',
                          )}
                        >
                          0{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                serif,
                                'text-xl leading-tight sm:text-2xl',
                                isActive ? 'text-[#FFFDF8]' : 'text-[#E8E2D7]',
                              )}
                            >
                              {suite.name}
                            </span>
                            {idx === suites.length - 1 && (
                              <span className="border border-[#C6A15B]/50 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.16em] text-[#E4CC96]">
                                Signature
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#AAA398]">
                            {suite.size} · {suite.bed}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-4 pl-8 sm:pl-0">
                        <div className="text-right">
                          <span className="block font-mono text-xs text-[#E4CC96]">
                            {inr(suite.singleRate)}
                          </span>
                          <span className="block text-[9px] uppercase tracking-[0.12em] text-[#AAA398]">
                            Single / nt
                          </span>
                        </div>
                        <a
                          href={`#${suite.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedIndex(idx);
                            scrollWithLenis(`#${suite.slug}`);
                          }}
                          aria-label={`Jump to ${suite.name}`}
                          className={cn(
                            'grid size-8 shrink-0 place-items-center border transition-colors',
                            isActive
                              ? 'border-[#C6A15B] bg-[#C6A15B] text-[#080808]'
                              : 'border-white/15 text-[#E4CC96] hover:border-[#C6A15B]',
                          )}
                        >
                          <ArrowDown className="size-3.5" aria-hidden />
                        </a>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </nav>
          </div>

          {/* Right column: Interactive 3D tilted live room stage */}
          <div className="suites-hero-stagger">
            <TiltedCard maxTilt={4} scaleOnHover={1.01}>
              <div className="relative aspect-[4/4.6] overflow-hidden border border-[#C6A15B]/45 bg-[#120e0b] shadow-[0_28px_70px_rgb(0_0_0/65%)]">
                {suites.map((suite, idx) => {
                  const isShown = idx === selectedIndex;
                  return (
                    <div
                      key={suite.slug}
                      aria-hidden={!isShown}
                      className="absolute inset-0 bg-cover bg-center will-change-[opacity,transform]"
                      style={{
                        backgroundImage: `url("${suite.image}")`,
                        opacity: isShown ? 1 : 0,
                        transform: reducedMotion || isShown ? 'scale(1)' : 'scale(1.07)',
                        transition: reducedMotion
                          ? 'none'
                          : 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080808]/95 via-[#080808]/25 to-[#080808]/20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-l border-t border-[#E4CC96]/65"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 border border-[#E4CC96]/35 bg-[#080808]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E4CC96] backdrop-blur-sm"
                >
                  0{selectedIndex + 1} / 0{suites.length}
                </span>

                <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8">
                  <p className="text-[9px] uppercase tracking-[0.24em] text-[#E4CC96]">
                    {activeSuite.view}
                  </p>
                  <h2 className={cn(serif, 'mt-2 text-3xl font-normal text-[#FFFDF8] sm:text-4xl')}>
                    {activeSuite.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#F4F0E8]/75">
                    {activeSuite.description}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                    <div>
                      <span className="block text-[9px] uppercase tracking-[0.16em] text-[#AAA398]">
                        Single occupancy
                      </span>
                      <span className={cn(serif, 'mt-0.5 block text-xl text-[#E4CC96]')}>
                        {inr(activeSuite.singleRate)}
                      </span>
                    </div>
                    <div className="border-l border-white/15 pl-4">
                      <span className="block text-[9px] uppercase tracking-[0.16em] text-[#AAA398]">
                        Double occupancy
                      </span>
                      <span className={cn(serif, 'mt-0.5 block text-xl text-[#E4CC96]')}>
                        {inr(activeSuite.doubleRate)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Magnet padding={28} strength={4}>
                      <Link
                        href={`/booking?suite=${encodeURIComponent(activeSuite.name)}`}
                        className="inline-flex h-11 items-center gap-2 bg-[#C6A15B] px-5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                      >
                        Book this suite <ArrowUpRight className="size-3.5" aria-hidden />
                      </Link>
                    </Magnet>
                    <Link
                      href={`/rooms/${activeSuite.slug}`}
                      className="border-b border-[#C6A15B]/60 pb-1 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline hover:text-[#FFFDF8]"
                    >
                      Room details
                    </Link>
                  </div>
                </div>
              </div>
            </TiltedCard>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="mt-12 border-t border-white/5 pt-4 opacity-55">
        <ScrollVelocity
          texts={['01 EXECUTIVE PREMIUM · 02 EXECUTIVE PREMIUM SUITE · 03 MVR EXECUTIVE PREMIUM SUITE · KANPUR ·']}
          velocity={24}
          className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]"
        />
      </div>
    </section>
  );
}
