'use client';

import { useEffect, useRef } from 'react';
import { Clock, MapPin, Mail } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { CHECK_IN_TIME, CHECK_OUT_TIME, CONTACT, serif } from '@/components/booking/booking-data';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const items = [
  {
    icon: Clock,
    title: 'Arrival and departure',
    text: `Check in from ${CHECK_IN_TIME}, check out by ${CHECK_OUT_TIME}.`,
  },
  {
    icon: MapPin,
    title: 'Where to find us',
    text: CONTACT.address,
  },
  {
    icon: Mail,
    title: 'A reply from a person',
    text: 'Every request is read by our team, and we answer by email.',
  },
];

export function StayDetails() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.stay-detail-card', {
        autoAlpha: 0,
        y: 22,
        duration: 0.7,
        stagger: 0.12,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <ul className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="stay-detail-card">
            <SpotlightCard className="h-full border border-white/10 bg-[#120e0b]/70 p-7 transition-colors hover:border-primary/40">
              <Icon className="size-5 text-primary" strokeWidth={1.4} aria-hidden />
              <h3 className={cn(serif, 'mt-5 text-2xl font-normal text-[#FFFDF8]')}>{title}</h3>
              <p className="mt-2 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">{text}</p>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
