'use client';

import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { gsap } from 'gsap';
import { BlurText } from '@/components/effects/BlurText';
import { ScrollVelocity } from '@/components/effects/ScrollVelocity';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
  type Suite,
} from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesHero({ suites }: { suites: Suite[] }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.suite-hero-card', {
        autoAlpha: 0,
        y: 24,
        duration: 0.65,
        stagger: 0.1,
        ease: GSAP_EASE,
        delay: 0.18,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-white/10 pt-[clamp(56px,8vw,112px)] pb-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(198_161_91/14%),transparent_68%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-6xl px-[6vw]">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#e4cc96]">
          <ShinyText text="Grace Suites · Room Tariff" />
        </p>
        <h1
          className={cn(
            serif,
            'mt-4 max-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
          )}
        >
          <BlurText text="Choose your suite" />
        </h1>
        <p className="mt-6 max-w-[52ch] text-[15px] leading-7 text-muted-foreground">
          Three room tiers designed around calm mornings, thoughtful work corners, and unhurried
          rest in Kanpur.
        </p>

        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2 border-y border-border/80 py-3.5 text-xs tracking-[0.06em] text-[#d8d2c6]">
          <span>
            Check-in <strong className="font-medium text-[#fffdf8]">{CHECK_IN_DISPLAY}</strong>
          </span>
          <span>
            Check-out <strong className="font-medium text-[#fffdf8]">{CHECK_OUT_DISPLAY}</strong>
          </span>
          <span>
            Extra person{' '}
            <strong className="font-medium text-[#e4cc96]">
              ₹{EXTRA_PERSON_CHARGE.toLocaleString('en-IN')} / night
            </strong>
          </span>
          <span className="text-muted-foreground">Taxes extra · Select facilities on request</span>
        </div>

        <nav
          aria-label="Jump to a suite"
          className="mt-8 grid gap-3 sm:grid-cols-3"
        >
          {suites.map((s, idx) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="suite-hero-card group block no-underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
            >
              <SpotlightCard
                spotlightColor="rgba(198, 161, 91, 0.18)"
                className="flex h-full items-end justify-between gap-4 border border-white/10 bg-[#120e0b]/80 px-5 py-4 transition-colors group-hover:border-[#c6a15b]/55"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#c6a15b]">
                    0{idx + 1} · From ₹{s.singleRate.toLocaleString('en-IN')}
                  </span>
                  <p className={cn(serif, 'mt-1.5 truncate text-xl text-[#fffdf8] transition-colors group-hover:text-[#e4cc96]')}>
                    {s.name}
                  </p>
                </div>
                <ArrowDownRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#c6a15b] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                />
              </SpotlightCard>
            </a>
          ))}
        </nav>
      </div>

      <div aria-hidden="true" className="mt-12 border-t border-white/5 pt-4 opacity-60">
        <ScrollVelocity
          texts={['EXECUTIVE PREMIUM · EXECUTIVE PREMIUM SUITE · MVR EXECUTIVE PREMIUM SUITE · KANPUR ·']}
          velocity={26}
          className="text-[10px] uppercase tracking-[0.26em] text-[#c6a15b]"
        />
      </div>
    </section>
  );
}
