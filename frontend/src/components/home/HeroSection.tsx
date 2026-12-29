'use client';

import { useEffect, useRef, useState } from 'react';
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

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionFlag();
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

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;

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

      gsap.to('.hero-backdrop', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero-copy-stage', {
        yPercent: -14,
        autoAlpha: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero-inset-frame', {
        scale: 1.045,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, hero);

    return () => context.revert();
  }, []);

  const currentIndex = slide.active;
  const currentSlide = HERO_BACKGROUNDS[currentIndex];

  return (
    <div className="lg:sticky lg:top-0 lg:z-0">
      <section
        ref={heroRef}
        className="relative isolate grid min-h-[max(680px,100svh)] place-items-center overflow-hidden bg-[#080808] px-[22px] pt-[145px] pb-[128px] text-[#F4F0E8] sm:min-h-[max(720px,100svh)] sm:px-6 sm:pt-36 sm:pb-24"
        aria-labelledby="home-hero-title"
      >
        <div className="hero-backdrop absolute inset-[-5%] z-0 opacity-95" aria-hidden="true">
          {HERO_BACKGROUNDS.map((bg, index) => {
            const isActive = currentIndex === index;
            const isPrevious = slide.prev === index;
            const isZoomed = !reducedMotion && mounted && (isActive || isPrevious);

            return (
              <div
                key={bg.src}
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
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#080808]/70 via-[#080808]/45 to-[#080808]/85" aria-hidden="true" />
        <HeroGoldDust />
        <div
          aria-hidden="true"
          className="hero-inset-frame pointer-events-none absolute inset-3 z-[3] border border-[#E4CC96]/35 sm:inset-5"
        />
        <div className="hero-copy-stage relative z-10 mx-auto w-full max-w-5xl pt-10 text-center">
          <p className="hero-kicker text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
            {SITE_CONFIG.location} <span className="px-2 text-[#C6A15B]">·</span> By MVR GRAND HOTEL
          </p>
          <h1 id="home-hero-title" className="hero-title mt-7 grid font-heading text-[clamp(82px,15vw,188px)] font-normal uppercase leading-[0.72] tracking-[0.025em]">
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
          <span className="hero-gold-line mx-auto mt-5 block h-px w-20 origin-center bg-[#C6A15B]" aria-hidden="true" />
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
            className="group inline-flex max-w-[calc(100vw-3rem)] items-center gap-2.5 border border-[#E4CC96]/30 bg-[#080808]/60 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8] no-underline backdrop-blur-md transition-colors hover:border-[#E4CC96]/70 hover:bg-[#080808]/80"
          >
            <span className="shrink-0 font-medium text-[#E4CC96]">
              {String(currentIndex + 1).padStart(2, '0')} / {String(HERO_BACKGROUNDS.length).padStart(2, '0')}
            </span>
            <span className="text-[#C6A15B]/70" aria-hidden="true">·</span>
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
          <ArrowDown aria-hidden="true" className="h-3.5 w-3.5 animate-bounce text-[#E4CC96] motion-reduce:animate-none" />
        </a>
      </section>
    </div>
  );
}
