'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let activeLenis: Lenis | null = null;

export function scrollWithLenis(target: string | number, duration = 1.35) {
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      duration,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
    return;
  }
  const el = document.querySelector(target);
  el?.scrollIntoView({ behavior: 'smooth' });
}

export function SmoothScroll() {
  const pathname = usePathname() ?? '/';
  const isUtilityRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/account') ||
    pathname === '/reset-password' ||
    pathname === '/verify-email';

  useEffect(() => {
    if (isUtilityRoute) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      autoRaf: false,
      anchors: true,
    });
    activeLenis = lenis;

    const handleScroll = () => {
      ScrollTrigger.update();
    };

    const updateLenis = (time: number) => lenis.raf(time * 1000);
    const unsubscribe = lenis.on('scroll', handleScroll);

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    const rafRefresh = requestAnimationFrame(refresh);
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      cancelAnimationFrame(rafRefresh);
      window.removeEventListener('load', refresh);
      gsap.ticker.remove(updateLenis);
      unsubscribe();
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, [isUtilityRoute]);

  useEffect(() => {
    if (isUtilityRoute) return;
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [pathname, isUtilityRoute]);

  return null;
}
