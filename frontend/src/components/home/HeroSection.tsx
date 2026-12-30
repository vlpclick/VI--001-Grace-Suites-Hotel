'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from '@/components/effects/Magnet';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { buttonVariants } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/constants';
import { EASE_LUXURY, GSAP_EASE, prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const HERO_BACKGROUNDS = [
  {
    src: '/images/gallery/695461274.jpg',
    label: 'Grace Suites Facade',
    href: '#suites',
  },
  {
    src: '/images/gallery/room2.jpg',
    label: 'Executive Premium',
    href: '/rooms/executive-premium',
  },
  {
    src: '/images/gallery/room9.jpg',
    label: 'Guest Lounge',
    href: '/about',
  },
  {
    src: '/images/gallery/room7.jpg',
    label: 'The Staircase & Corridor',
    href: '/gallery',
  },
  {
    src: '/images/gallery/room8.jpg',
    label: 'Front Desk & Reception',
    href: '/contact',
  },
] as const;

const SLIDE_INTERVAL_MS = 4500;
const SLIDE_FADE_MS = 1800;

const HeroGoldDust = dynamic(
  () => import('./HeroGoldDust').then((mod) => mod.HeroGoldDust),
  { ssr: false, loading: () => null },
);

function SplitLetters({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((char, index) => (
        <span key={`${char}-${index}`} className="inline-block overflow-hidden align-bottom">
          <span className="hero-letter inline-block" aria-hidden="true">
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </span>
  );
}

function DoorPhotoCanvas({
  side,
  currentIndex,
  prevIndex,
  mounted,
  reducedMotion,
}: {
  side: 'left' | 'right';
  currentIndex: number;
  prevIndex: number | null;
  mounted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <div className={`hero-door-${side} relative h-full w-1/2 overflow-hidden will-change-transform`}>
      <div
        className={`hero-backdrop absolute inset-y-[-5%] w-[200%] opacity-95 ${
          side === 'left' ? 'left-0' : '-left-full'
        }`}
      >
        {HERO_BACKGROUNDS.map((bg, index) => {
          const isActive = currentIndex === index;
          const isPrevious = prevIndex === index;
          const isZoomed = !reducedMotion && mounted && (isActive || isPrevious);

          return (
            <div
              key={`${side}-${bg.src}`}
              className="absolute inset-0 bg-cover bg-center will-change-[opacity,transform] max-[700px]:bg-[position:55%_center]"
              style={{
                backgroundImage: `url("${bg.src}")`,
                zIndex: isActive ? 2 : isPrevious ? 1 : 0,
                opacity: isActive ? 1 : 0,
                transform: isZoomed ? 'scale(1.08)' : 'scale(1)',
                transition: reducedMotion
                  ? `opacity ${SLIDE_FADE_MS}ms ease-in-out`
                  : `opacity ${SLIDE_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1), transform 8000ms linear`,
              }}
            />
          );
        })}
      </div>
      <div
        className="absolute inset-0 z-[3] bg-gradient-to-b from-[#080808]/72 via-[#080808]/45 to-[#080808]/88"
        aria-hidden="true"
      />
    </div>
  );
}

export function HeroSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionFlag();
  const { shouldMount: mountDust } = useNearViewport(trackRef, {
    mountMargin: '400px 0px',
    disabled: reducedMotion,
  });
  const [mounted, setMounted] = useState(false);
  const [slide, setSlide] = useState<{ active: number; prev: number | null }>({
    active: 0,
    prev: null,
  });

  useEffect(() => {
    const rafId = requestAnimationFrame(() => setMounted(true));
    const timer = window.setInterval(() => {
      setSlide((current) => ({
        active: (current.active + 1) % HERO_BACKGROUNDS.length,
        prev: current.active,
      }));
    }, SLIDE_INTERVAL_MS);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(timer);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: { ease: 'expo.out' },
      });
      intro
        .from('.hero-kicker', { autoAlpha: 0, y: 14, duration: 0.55 }, 0.08)
        .from(
          '.hero-letter',
          {
            scaleY: 0.14,
            skewX: -20,
            yPercent: 40,
            autoAlpha: 0,
            transformOrigin: 'bottom left',
            duration: 0.8,
            stagger: 0.028,
          },
          0.12,
        )
        .from(
          '.hero-inline-media',
          {
            scaleX: 0,
            scaleY: 0.2,
            autoAlpha: 0,
            transformOrigin: 'center center',
            duration: 0.65,
          },
          0.36,
        )
        .from(
          '.hero-tagline',
          {
            autoAlpha: 0,
            y: 16,
            duration: 0.65,
            ease: GSAP_EASE,
          },
          0.42,
        )
        .fromTo(
          '.hero-gold-line',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.68, ease: 'power2.inOut' },
          0.5,
        )
        .from('.hero-actions', { autoAlpha: 0, y: 18, duration: 0.62, ease: GSAP_EASE }, 0.56);

      // Single scrubbed ScrollTrigger timeline synced 1:1 with Lenis
      const doorTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      doorTimeline
        .to(
          '.hero-copy-stage',
          {
            y: -48,
            scale: 0.96,
            autoAlpha: 0,
            duration: 0.36,
            ease: 'power2.in',
          },
          0,
        )
        .to(
          '.hero-room-caption, .hero-scroll-link',
          {
            autoAlpha: 0,
            y: 14,
            duration: 0.24,
            ease: 'power2.in',
          },
          0,
        )
        .to(
          '.hero-inset-frame',
          {
            scale: 1.045,
            autoAlpha: 0,
            duration: 0.35,
          },
          0,
        )
        .fromTo(
          '.hero-door-thread',
          { scaleY: 0, autoAlpha: 0 },
          { scaleY: 1, autoAlpha: 0.9, duration: 0.35, ease: 'power2.out' },
          0.22,
        )
        .to(
          '.hero-door-left',
          { xPercent: -102, duration: 0.78, ease: 'power2.inOut' },
          0.18,
        )
        .to(
          '.hero-door-right',
          { xPercent: 102, duration: 0.78, ease: 'power2.inOut' },
          0.18,
        )
        .fromTo(
          '.hero-threshold-reveal',
          { autoAlpha: 0, scale: 0.94 },
          { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' },
          0.42,
        );
    }, track);

    return () => context.revert();
  }, []);

  const currentIndex = slide.active;
  const currentSlide = HERO_BACKGROUNDS[currentIndex];

  return (
    <div
      ref={trackRef}
      className={reducedMotion ? 'relative z-0' : 'relative z-0 h-[145svh] md:h-[165svh]'}
    >
      <section
        ref={stageRef}
        className={`relative isolate grid min-h-[max(680px,100svh)] place-items-center overflow-hidden bg-[#080808] px-[22px] pt-[145px] pb-[128px] text-[#F4F0E8] sm:min-h-[max(720px,100svh)] sm:px-6 sm:pt-36 sm:pb-24 ${
          reducedMotion ? '' : 'sticky top-0 h-[100svh]'
        }`}
        aria-labelledby="home-hero-title"
      >
        {/* Warm foyer threshold revealed behind the parting photo doors */}
        <div
          aria-hidden="true"
          className="hero-threshold-reveal pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center bg-[#080808]"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 52% 60% at 50% 50%, rgba(198,161,91,0.16), transparent 70%)',
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.34em] text-[#E4CC96]/80">
            Step Inside
          </p>
          <p className="mt-3 font-heading text-3xl font-normal tracking-wide text-[#FFFDF8] sm:text-4xl">
            Kanpur’s quiet sanctuary
          </p>
        </div>

        {/* Twin hotel photo doors splitting left & right on scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] flex overflow-hidden"
        >
          <DoorPhotoCanvas
            side="left"
            currentIndex={currentIndex}
            prevIndex={slide.prev}
            mounted={mounted}
            reducedMotion={reducedMotion}
          />
          <DoorPhotoCanvas
            side="right"
            currentIndex={currentIndex}
            prevIndex={slide.prev}
            mounted={mounted}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Central vertical gold thread dropping from the divider into Philosophy */}
        <div
          aria-hidden="true"
          className="hero-door-thread pointer-events-none absolute bottom-0 left-1/2 top-[52%] z-[2] w-px -translate-x-1/2 origin-top bg-gradient-to-b from-[#E4CC96] via-[#C6A15B]/75 to-[#C6A15B]/20"
          style={{ transform: 'scaleY(0)' }}
        />

        {mountDust && <HeroGoldDust />}

        <div
          aria-hidden="true"
          className="hero-inset-frame pointer-events-none absolute inset-3 z-[3] border border-[#E4CC96]/35 sm:inset-5"
        />

        <div className="hero-copy-stage relative z-10 mx-auto w-full max-w-5xl pt-10 text-center">
          <p className="hero-kicker text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
            {SITE_CONFIG.location} <span className="px-2 text-[#C6A15B]">·</span> By MVR GRAND HOTEL
          </p>
          <h1
            id="home-hero-title"
            className="hero-title mt-7 grid font-heading text-[clamp(82px,15vw,188px)] font-normal uppercase leading-[0.72] tracking-[0.025em]"
          >
            <SplitLetters text="Grace" />
            <SplitLetters text="Suites" className="text-[0.72em] tracking-[0.19em] text-[#E4CC96]" />
          </h1>
          <div className="hero-tagline mt-9 flex flex-wrap items-center justify-center gap-3 font-heading text-2xl font-normal tracking-wide text-[#F4F0E8]/90 sm:gap-4 sm:text-3xl">
            <span>Where Luxury</span>
            <span
              aria-hidden="true"
              className="hero-inline-media relative inline-block h-10 w-20 overflow-hidden border border-[#C6A15B]/65 bg-[#120e0b] align-middle shadow-[0_6px_24px_rgb(0_0_0/55%)] sm:h-12 sm:w-24"
            >
              {HERO_BACKGROUNDS.map((bg, index) => (
                <span
                  key={bg.src}
                  className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
                  style={{
                    backgroundImage: `url("${bg.src}")`,
                    opacity: currentIndex === index ? 1 : 0,
                  }}
                />
              ))}
            </span>
            <span>Meets Comfort.</span>
          </div>
          <span
            className="hero-gold-line mx-auto mt-5 block h-px w-20 origin-center bg-[#C6A15B]"
            aria-hidden="true"
          />
          <div className="hero-actions mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
            <a
              href="#suites"
              onClick={(e) => {
                e.preventDefault();
                scrollWithLenis('#suites');
              }}
              className={`${buttonVariants({ variant: 'default', size: 'lg' })} min-h-12 rounded-none border border-[#C6A15B] bg-[#C6A15B] px-6 text-[10px] uppercase tracking-[0.18em] text-[#080808] hover:bg-[#E4CC96]`}
            >
              Explore suites
            </a>
            <Magnet padding={40} strength={5}>
              <Link
                href="/booking"
                className="hero-secondary-cta inline-flex min-h-11 items-center justify-center border border-[#C6A15B]/80 bg-[#080808]/30 px-5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F4F0E8] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
              >
                Book now
              </Link>
            </Magnet>
          </div>
        </div>

        <div className="hero-room-caption absolute bottom-16 left-1/2 z-10 -translate-x-1/2 sm:bottom-8 sm:left-9 sm:translate-x-0">
          <Link
            href={currentSlide.href}
            className="group inline-flex max-w-[calc(100vw-3rem)] items-center gap-2.5 border border-[#E4CC96]/30 bg-[#080808]/88 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8] no-underline transition-colors hover:border-[#E4CC96]/70 hover:bg-[#080808]"
          >
            <span className="shrink-0 font-medium text-[#E4CC96]">
              {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(HERO_BACKGROUNDS.length).padStart(2, '0')}
            </span>
            <span className="text-[#C6A15B]/70" aria-hidden="true">
              ·
            </span>
            <span className="relative overflow-hidden whitespace-nowrap">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={currentSlide.src}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.45, ease: EASE_LUXURY }}
                  className="inline-block truncate"
                >
                  {currentSlide.label}
                </motion.span>
              </AnimatePresence>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3 w-3 shrink-0 text-[#E4CC96] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <a
          className="hero-scroll-link absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8]/75 no-underline"
          href="#philosophy"
          onClick={(e) => {
            e.preventDefault();
            scrollWithLenis('#philosophy');
          }}
        >
          <span>Scroll to discover</span>
          <ArrowDown
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-bounce text-[#E4CC96] motion-reduce:animate-none"
          />
        </a>
      </section>
    </div>
  );
}
