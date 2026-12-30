'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Crown } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { Magnet } from '@/components/effects/Magnet';
import { ScrollVelocity } from '@/components/effects/ScrollVelocity';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const SEAL_RADIUS = 54;
const SEAL_CIRCUMFERENCE = 2 * Math.PI * SEAL_RADIUS;

function GraceSealGraphic({ animated }: { animated: boolean }) {
  return (
    <div className="relative mb-5 grid size-24 place-items-center sm:size-28" aria-hidden="true">
      <div
        className="bc-seal-halo pointer-events-none absolute inset-[-20%] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(198,161,91,0.22), transparent 68%)',
        }}
      />
      <svg viewBox="0 0 120 120" className="size-full text-[#94733B]">
        <defs>
          <path
            id="graceSealPath"
            d="M 60, 60 m -41, 0 a 41,41 0 1,1 82,0 a 41,41 0 1,1 -82,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r={SEAL_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        <circle
          className={animated ? 'bc-seal-ring' : undefined}
          cx="60"
          cy="60"
          r={SEAL_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          transform="rotate(-90 60 60)"
        />
        <g className={animated ? 'booking-crest' : undefined}>
          <text fill="currentColor" fontSize="6.7" letterSpacing="2.1">
            <textPath href="#graceSealPath" startOffset="0%">
              GRACE SUITES · BY MVR GRAND HOTEL ·
            </textPath>
          </text>
        </g>
      </svg>
      <Crown className="pointer-events-none absolute size-5 text-[#94733B]/85" strokeWidth={1.4} />
    </div>
  );
}

export function BookingCloseSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to('.booking-crest', {
        rotation: 360,
        svgOrigin: '60 60',
        duration: 36,
        repeat: -1,
        ease: 'none',
      });

      gsap.set('.bc-seal-ring', {
        strokeDasharray: SEAL_CIRCUMFERENCE,
        strokeDashoffset: SEAL_CIRCUMFERENCE,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        '.bc-thread-drop',
        { scaleY: 0 },
        { scaleY: 1, duration: 0.38, ease: 'power2.out' },
        0,
      )
        .to(
          '.bc-seal-ring',
          { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' },
          0.08,
        )
        .fromTo(
          '.bc-seal-halo',
          { scale: 0.65, opacity: 0.35 },
          { scale: 1.25, opacity: 1, duration: 0.75, ease: 'power2.out' },
          0.12,
        )
        .fromTo(
          '.booking-vignette-left',
          { y: 42, rotate: -3 },
          { y: -28, rotate: 0, duration: 1, ease: 'none' },
          0,
        )
        .fromTo(
          '.booking-vignette-right',
          { y: -36, rotate: 3 },
          { y: 28, rotate: 0, duration: 1, ease: 'none' },
          0,
        )
        .fromTo(
          '.bc-actions-step',
          { y: 18, autoAlpha: 0.45 },
          { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' },
          0.18,
        );
    }, track);

    return () => ctx.revert();
  }, []);

  if (reducedMotion) {
    return (
      <section
        className="booking-close relative flex min-h-[560px] flex-col items-center justify-center overflow-hidden bg-[#F4F0E8] px-6 pb-20 pt-24 text-center text-[#080808]"
        aria-labelledby="booking-close-title"
      >
        <div className="relative z-10 flex flex-col items-center">
          <GraceSealGraphic animated={false} />
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">
            Your time begins here
          </p>
          <h2
            id="booking-close-title"
            className="mt-5 max-w-4xl font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl"
          >
            <BlurText text="Your exceptional stay" className="justify-center" />{' '}
            <em className="font-normal text-[#94733B]">starts with a hello.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-7 text-[#57534B]">
            Tell us what brings you to Kanpur. We’ll be glad to help you plan your stay.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
            <Link
              href="/booking"
              className="inline-flex min-h-12 items-center gap-3 bg-[#C6A15B] px-6 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
            >
              Book your stay <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline hover:text-[#94733B]"
            >
              Make an enquiry <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div aria-hidden="true" className="mt-16 w-full border-t border-[#94733B]/15 pt-5 opacity-70">
          <ScrollVelocity
            texts={[
              'RESERVE DIRECT · BEST RATE GUARANTEED · KANPUR · GRACE SUITES BY MVR GRAND HOTEL ·',
            ]}
            velocity={28}
            className="text-[10px] uppercase tracking-[0.26em] text-[#94733B]"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      className="booking-close relative bg-[#F4F0E8] text-[#080808]"
      aria-labelledby="booking-close-title"
    >
      <div ref={trackRef} className="relative h-[135svh] md:h-[165svh]">
        <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-between overflow-hidden px-6 pb-8 pt-10 text-center sm:px-12 sm:pt-14">
          {/* Incoming vertical gold thread connecting straight into the Grace seal */}
          <span
            aria-hidden="true"
            className="bc-thread-drop pointer-events-none h-10 w-px origin-top bg-gradient-to-b from-[#94733B]/25 to-[#94733B] sm:h-14"
            style={{ transform: 'scaleY(0)' }}
          />

          <div className="relative mx-auto flex w-full max-w-6xl items-center justify-center">
            {/* Left framed hotel vignette */}
            <div
              aria-hidden="true"
              className="booking-vignette-left pointer-events-none absolute left-0 top-0 hidden h-56 w-40 overflow-hidden border border-[#94733B]/45 bg-[#120e0b] p-1.5 shadow-[0_24px_60px_rgba(43,34,18,0.16)] lg:block xl:left-4 xl:h-64 xl:w-44"
            >
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/gallery/room3.jpg")' }}
              />
            </div>

            {/* Centerpiece Grace Seal + Editorial Invitation + Actions */}
            <div className="relative z-10 flex max-w-3xl flex-col items-center">
              <GraceSealGraphic animated />

              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">
                Your time begins here
              </p>
              <h2
                id="booking-close-title"
                className="mt-4 font-heading text-4xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl"
              >
                <BlurText text="Your exceptional stay" className="justify-center" />{' '}
                <em className="font-normal text-[#94733B]">starts with a hello.</em>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-xs leading-7 text-[#57534B] sm:text-[13px]">
                Tell us what brings you to Kanpur. We’ll be glad to help you plan your stay.
              </p>

              <div className="bc-actions-step mt-7 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
                <Magnet padding={36} strength={5}>
                  <Link
                    href="/booking"
                    className="inline-flex min-h-12 items-center gap-3 bg-[#C6A15B] px-7 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#94733B]"
                  >
                    Book your stay <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </Magnet>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline hover:text-[#94733B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#94733B]"
                >
                  Make an enquiry <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right framed hotel vignette */}
            <div
              aria-hidden="true"
              className="booking-vignette-right pointer-events-none absolute bottom-0 right-0 hidden h-56 w-40 overflow-hidden border border-[#94733B]/45 bg-[#120e0b] p-1.5 shadow-[0_24px_60px_rgba(43,34,18,0.16)] lg:block xl:right-4 xl:h-64 xl:w-44"
            >
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
              />
            </div>
          </div>

          <div aria-hidden="true" className="w-full border-t border-[#94733B]/15 pt-4 opacity-80">
            <ScrollVelocity
              texts={[
                'RESERVE DIRECT · BEST RATE GUARANTEED · KANPUR · GRACE SUITES BY MVR GRAND HOTEL ·',
              ]}
              velocity={28}
              className="text-[10px] uppercase tracking-[0.26em] text-[#94733B]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
