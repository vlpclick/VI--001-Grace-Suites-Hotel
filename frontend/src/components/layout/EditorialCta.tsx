'use client';

import { useEffect, useId, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { Magnet } from '@/components/effects/Magnet';
import { ScrollVelocity } from '@/components/effects/ScrollVelocity';
import { Button } from '@/components/ui/button';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export interface EditorialCtaChip {
  label: string;
  sublabel?: string;
  href: string;
}

interface EditorialCtaProps {
  eyebrow?: string;
  title: string;
  emphasis?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  leftImage?: string;
  rightImage?: string;
  chips?: readonly EditorialCtaChip[];
  ticker?: string;
}

export function EditorialCta({
  eyebrow = 'Direct Reservation',
  title,
  emphasis,
  description,
  ctaLabel = 'Reserve your stay',
  ctaHref = '/booking',
  secondaryLabel,
  secondaryHref,
  leftImage = '/images/gallery/room1.jpg',
  rightImage = '/images/gallery/684714922.jpg',
  chips,
  ticker = 'GRACE SUITES · KANPUR · BY MVR GRAND HOTEL · DIRECT STAY CONCIERGE ·',
}: EditorialCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const sealId = useId();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to('.editorial-cta-crest', {
        rotation: 360,
        duration: 38,
        repeat: -1,
        ease: 'none',
      });

      const media = gsap.matchMedia();
      media.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          '.editorial-vignette-left',
          { yPercent: 18 },
          {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
        gsap.fromTo(
          '.editorial-vignette-right',
          { yPercent: -18 },
          {
            yPercent: 18,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#94733B]/20 bg-[#F4F0E8] px-[6vw] pt-[clamp(76px,9vw,124px)] pb-14 text-center text-[#080808]"
    >
      <div
        aria-hidden="true"
        className="editorial-vignette-left pointer-events-none absolute left-8 top-14 hidden h-52 w-36 overflow-hidden border border-[#94733B]/30 shadow-lg lg:block"
      >
        <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${leftImage}")` }} />
      </div>

      <div
        aria-hidden="true"
        className="editorial-vignette-right pointer-events-none absolute right-8 bottom-20 hidden h-52 w-36 overflow-hidden border border-[#94733B]/30 shadow-lg lg:block"
      >
        <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${rightImage}")` }} />
      </div>

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        <div aria-hidden="true" className="mb-5 grid size-14 place-items-center text-[#94733B]">
          <svg viewBox="0 0 100 100" className="editorial-cta-crest size-14">
            <defs>
              <path
                id={sealId}
                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
              />
            </defs>
            <text fill="currentColor" fontSize="9.2" letterSpacing="3.4">
              <textPath href={`#${sealId}`}>GRACE SUITES · BY MVR GRAND HOTEL ·</textPath>
            </text>
          </svg>
        </div>

        <p className="text-[9px] uppercase tracking-[0.28em] text-[#94733B]">{eyebrow}</p>
        <h2 className={cn(serif, 'mt-4 text-4xl font-normal tracking-tight md:text-6xl')}>
          <BlurText text={title} className="justify-center" />
          {emphasis && (
            <>
              {' '}
              <em className="font-normal text-[#94733B]">{emphasis}</em>
            </>
          )}
        </h2>
        {description && (
          <p className="mx-auto mt-4 max-w-[44ch] text-[15px] leading-7 text-[#57534B]">
            {description}
          </p>
        )}

        {chips && chips.length > 0 && (
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            {chips.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="group inline-flex items-center gap-2 border border-[#94733B]/35 bg-white/60 px-4 py-2 text-[11px] tracking-[0.06em] text-[#080808] no-underline transition-colors hover:border-[#94733B] hover:bg-[#C6A15B]/15"
              >
                <span className="font-medium">{chip.label}</span>
                {chip.sublabel && <span className="text-[#7B6947]">{chip.sublabel}</span>}
                <ArrowUpRight className="size-3 text-[#94733B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </Link>
            ))}
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
          <Magnet padding={40} strength={5}>
            <Button
              nativeButton={false}
              render={<Link href={ctaHref} />}
              className="h-12 rounded-none border border-primary bg-primary px-10 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
            >
              {ctaLabel}
            </Button>
          </Magnet>
          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center gap-2 border-b border-[#94733B]/55 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#080808] no-underline transition-colors hover:text-[#94733B]"
            >
              {secondaryLabel} <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="mt-14 border-t border-[#94733B]/15 pt-5 opacity-65">
        <ScrollVelocity
          texts={[ticker]}
          velocity={24}
          className="text-[10px] uppercase tracking-[0.26em] text-[#94733B]"
        />
      </div>
    </section>
  );
}
