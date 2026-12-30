'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { FlowingMenu } from '@/components/effects/FlowingMenu';
import { ShinyText } from '@/components/effects/ShinyText';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { PRINCIPLES, serif } from './about-data';
import { cn } from '@/lib/utils';

const PRINCIPLE_IMAGES = [
  '/images/gallery/room1.jpg',
  '/images/gallery/room8.jpg',
  '/images/gallery/room6.jpg',
] as const;

export function AboutPrinciples() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.principle-row', {
        autoAlpha: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.14,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: 'top 78%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const flowingItems = PRINCIPLES.map((p, index) => ({
    index: `0${index + 1}`,
    title: p.title,
    description: p.text,
    image: PRINCIPLE_IMAGES[index % PRINCIPLE_IMAGES.length],
  }));

  return (
    <section ref={ref} className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
          <ShinyText text="Our Standards" />
        </p>
        <h2 className={cn(serif, 'mt-3 text-4xl font-normal tracking-tight md:text-5xl')}>
          <BlurText text="What we care about" />
        </h2>
        <FlowingMenu items={flowingItems} serifClassName={serif} />
      </div>
    </section>
  );
}
