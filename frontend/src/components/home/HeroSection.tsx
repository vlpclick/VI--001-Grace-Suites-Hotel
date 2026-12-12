'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buttonVariants } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/constants';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        '.hero-backdrop',
        { scale: 1.04 },
        { scale: 1.12, duration: 16, ease: 'none' },
      );
      gsap.from('.hero-kicker, .hero-title, .hero-tagline, .hero-actions', {
        autoAlpha: 0,
        y: 24,
        duration: 0.9,
        stagger: 0.16,
        ease: 'power3.out',
        delay: 0.15,
      });
      gsap.fromTo(
        '.hero-gold-line',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: 'power2.inOut', delay: 0.65 },
      );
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
    }, hero);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="home-hero relative isolate min-h-[100svh] overflow-hidden bg-[#080808] px-6 pb-24 pt-36 text-[#F4F0E8]"
      aria-labelledby="home-hero-title"
    >
      <div
        className="hero-backdrop absolute inset-[-5%] z-0 scale-[1.04] bg-cover bg-center"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2400&q=88")' }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#080808]/65 via-[#080808]/20 to-[#080808]/50" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-5xl pt-10 text-center">
        <p className="hero-kicker text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
          {SITE_CONFIG.location} <span className="px-2 text-[#C6A15B]">·</span> By MVR
        </p>
        <h1 id="home-hero-title" className="hero-title mt-7 grid font-heading text-[clamp(82px,15vw,188px)] font-normal uppercase leading-[0.72] tracking-[0.025em]">
          Grace
          <span className="text-[0.72em] tracking-[0.19em] text-[#E4CC96]">Suites</span>
        </h1>
        <p className="hero-tagline mt-9 font-heading text-2xl font-normal tracking-wide text-[#F4F0E8]/90 sm:text-3xl">
          {SITE_CONFIG.tagline}
        </p>
        <span className="hero-gold-line mx-auto mt-5 block h-px w-20 origin-center bg-[#C6A15B]" aria-hidden="true" />
        <div className="hero-actions mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
          <Link href="#suites" className={`${buttonVariants({ variant: 'default', size: 'lg' })} hero-cta min-h-12 rounded-none border border-[#C6A15B] bg-[#C6A15B] px-6 text-[10px] uppercase tracking-[0.18em] text-[#080808] hover:bg-[#E4CC96]`}>
            Explore suites
          </Link>
          <Link
            href="/booking"
            className="hero-secondary-cta inline-flex min-h-11 items-center justify-center border border-[#C6A15B]/80 bg-[#080808]/30 px-5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F4F0E8] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
          >
            Book now
          </Link>
        </div>
      </div>
      <a className="hero-scroll-link absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8]/75 no-underline" href="#philosophy">
        <span>Scroll to discover</span>
        <ArrowDown aria-hidden="true" className="h-3.5 w-3.5 animate-bounce text-[#E4CC96] motion-reduce:animate-none" />
      </a>
    </section>
  );
}
