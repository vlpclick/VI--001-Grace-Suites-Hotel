'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ScrollMorphShowcaseProps {
  id?: string;
  ariaLabelledBy?: string;
  introLeft: string;
  introRight: string;
  emblem: ReactNode;
  cardSide?: 'left' | 'right';
  surface?: 'obsidian' | 'charcoal';
  refreshPriority?: number;
  editorialContent: ReactNode;
  cardContent: ReactNode;
}

/**
 * Reusable pinned scroll-morph showcase:
 * 1) Centered gold emblem badge parts two kinetic display words while expanding
 * 2) Badge dissolves into a rich framed visual gliding to left or right column
 * 3) Editorial copy + actions rise into the opposing column, then unpins smoothly
 */
export function ScrollMorphShowcase({
  id,
  ariaLabelledBy,
  introLeft,
  introRight,
  emblem,
  cardSide = 'right',
  surface = 'obsidian',
  refreshPriority = 1,
  editorialContent,
  cardContent,
}: ScrollMorphShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add('(min-width: 1024px)', () => {
        const card = el.querySelector<HTMLElement>('.morph-card');
        const leftWord = el.querySelector<HTMLElement>('.morph-word-left');
        const rightWord = el.querySelector<HTMLElement>('.morph-word-right');
        const introRow = el.querySelector<HTMLElement>('.morph-intro-row');
        const emblemEl = el.querySelector<HTMLElement>('.morph-emblem');
        const cardBody = el.querySelector<HTMLElement>('.morph-card-content');
        const editorial = el.querySelector<HTMLElement>('.morph-editorial');

        if (!card || !leftWord || !rightWord || !introRow || !emblemEl || !cardBody || !editorial) {
          return;
        }

        const getCenterDeltaX = () => {
          const currentX = Number(gsap.getProperty(card, 'x')) || 0;
          const rect = card.getBoundingClientRect();
          const naturalCenterX = rect.left - currentX + rect.width / 2;
          return window.innerWidth / 2 - naturalCenterX;
        };

        gsap.set(introRow, { autoAlpha: 1 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=135%',
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority,
          },
        });

        tl.fromTo(
          card,
          { x: getCenterDeltaX, scale: 0.13 },
          { x: getCenterDeltaX, scale: 0.78, duration: 0.42, ease: 'power2.inOut' },
          0,
        )
          .fromTo(
            leftWord,
            { x: 0, autoAlpha: 1 },
            { x: -175, autoAlpha: 0.16, duration: 0.42, ease: 'power2.inOut' },
            0,
          )
          .fromTo(
            rightWord,
            { x: 0, autoAlpha: 1 },
            { x: 175, autoAlpha: 0.16, duration: 0.42, ease: 'power2.inOut' },
            0,
          )
          .to(card, { x: 0, scale: 1, duration: 0.36, ease: 'power3.inOut' }, 0.42)
          .fromTo(
            emblemEl,
            { autoAlpha: 1, scale: 2.8 },
            { autoAlpha: 0, scale: 0.7, duration: 0.24, ease: 'power2.out' },
            0.42,
          )
          .fromTo(
            cardBody,
            { autoAlpha: 0, scale: 1.06 },
            { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out' },
            0.48,
          )
          .to([leftWord, rightWord], { autoAlpha: 0, duration: 0.2, ease: 'power1.out' }, 0.44)
          .fromTo(
            editorial,
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' },
            0.5,
          )
          .to({}, { duration: 0.22 });
      });
    }, el);

    return () => ctx.revert();
  }, [refreshPriority]);

  return (
    <div className="relative">
      <section
        ref={sectionRef}
        id={id}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          'relative flex min-h-[680px] items-center overflow-hidden px-6 py-24 text-[#F4F0E8] sm:px-12 lg:min-h-screen lg:px-[8vw] lg:py-0',
          surface === 'charcoal' ? 'bg-[#151515]' : 'bg-[#080808]',
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(198,161,91,0.11),transparent_62%)]"
        />

        <div
          aria-hidden="true"
          className="morph-intro-row pointer-events-none absolute inset-0 z-10 hidden items-center justify-center opacity-0 lg:flex"
        >
          <div className="flex items-center gap-24">
            <span className="morph-word-left font-heading text-4xl uppercase tracking-[0.06em] text-[#FFFDF8] xl:text-5xl">
              {introLeft}
            </span>
            <span className="w-14 shrink-0" />
            <span className="morph-word-right font-heading text-4xl uppercase tracking-[0.06em] text-[#E4CC96] xl:text-5xl">
              {introRight}
            </span>
          </div>
        </div>

        <div className="relative z-20 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div
            className={cn(
              'morph-editorial max-w-xl',
              cardSide === 'left' ? 'lg:order-2' : 'lg:order-1',
            )}
          >
            {editorialContent}
          </div>

          <div
            className={cn(
              'flex justify-center',
              cardSide === 'left' ? 'lg:order-1 lg:justify-start' : 'lg:order-2 lg:justify-end',
            )}
          >
            <div className="morph-card relative aspect-[4/4.2] w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#C6A15B]/55 bg-[#120e0b] shadow-[0_32px_90px_rgb(0_0_0/75%)] will-change-transform">
              <div
                aria-hidden="true"
                className="morph-emblem pointer-events-none absolute inset-0 z-20 hidden place-items-center bg-[#0d0b09] lg:grid"
              >
                <div className="grid size-24 place-items-center rounded-2xl border border-[#E4CC96]/50 bg-[#15120d]">
                  {emblem}
                </div>
              </div>

              <div className="morph-card-content relative h-full w-full">{cardContent}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
