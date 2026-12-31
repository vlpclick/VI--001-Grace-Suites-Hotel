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
    ScrollTrigger.config({ ignoreMobileResize: true });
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

    let refreshTimer = 0;
    const scheduleRefresh = (delay = 120) => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, delay);
    };

    const refresh = () => ScrollTrigger.refresh();
    const rafRefresh = requestAnimationFrame(refresh);
    const settleTimer = window.setTimeout(refresh, 300);
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    // Keep all ScrollTrigger start/end offsets accurate when sections settle or accordions toggle
    const mainEl = document.querySelector('main');
    let lastMainHeight = mainEl?.getBoundingClientRect().height ?? 0;
    const resizeObserver = mainEl
      ? new ResizeObserver((entries) => {
          const nextHeight = entries[0]?.contentRect.height ?? 0;
          if (Math.abs(nextHeight - lastMainHeight) >= 24) {
            lastMainHeight = nextHeight;
            scheduleRefresh(120);
          }
        })
      : null;
    if (mainEl && resizeObserver) {
      resizeObserver.observe(mainEl);
    }

    return () => {
      cancelAnimationFrame(rafRefresh);
      window.clearTimeout(settleTimer);
      window.clearTimeout(refreshTimer);
      resizeObserver?.disconnect();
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
