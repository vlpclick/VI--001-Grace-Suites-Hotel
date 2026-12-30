'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from '@/components/effects/Magnet';
import { ShinyText } from '@/components/effects/ShinyText';
import { Button } from '@/components/ui/button';
import { prefersReducedMotion } from '@/lib/motion';
import { HERO_IMAGE, serif } from './about-data';
import { cn } from '@/lib/utils';

const lines = ['A quiet place in a busy city.']; // TODO: your own headline

/** The page's one load moment: headline lines rise out of a mask, then the photo opens. */
export function AboutHero() {
  const reduce = useReducedMotion();
  const imgRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = imgRef.current;
    const inner = parallaxRef.current;
    if (!host || !inner || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: -6, scale: 1.06 },
        {
          yPercent: 8,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: host,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }, host);

    return () => ctx.revert();
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-[#080808]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-[.42]"
        style={{ backgroundImage: `url("${HERO_IMAGE}")` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#080808]/35 via-[#080808]/45 to-[#080808]/60"
      />

      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-88px)] max-w-6xl items-center gap-12 px-[6vw] py-16 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="Kanpur · By MVR GRAND HOTEL" />
          </p>
          <h1
            className={cn(
              serif,
              'text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
            )}
          >
            {lines.map((t, i) => (
              <span key={t} className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className="block"
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.95, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-[42ch] text-[15px] leading-7 text-muted-foreground">
            Grace Suites By MVR GRAND HOTEL is a small hotel in Kanpur, Uttar Pradesh, made for guests who value
            comfort over spectacle. {/* TODO */}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Magnet padding={36} strength={5}>
              <Button
                nativeButton={false}
                render={<Link href="/booking" />}
                className="h-12 rounded-none border border-primary bg-primary px-8 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
              >
                Reserve your stay
              </Button>
            </Magnet>
            <Link
              href="/suites"
              className="text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]"
            >
              View the suites
            </Link>
          </div>
        </div>

        <motion.div
          ref={imgRef}
          initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: 'inset(0% 0 0 0)' }}
          transition={{ duration: 1.2, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-[4/5] w-full overflow-hidden border border-primary/45"
        >
          <div
            ref={parallaxRef}
            aria-hidden
            style={{ backgroundImage: `url("${HERO_IMAGE}")` }}
            className="absolute inset-x-0 -top-[10%] -bottom-[10%] bg-cover bg-[position:40%_center] will-change-transform"
          />
        </motion.div>
      </div>
    </section>
  );
}
