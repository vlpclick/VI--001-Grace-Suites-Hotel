'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import { useNearViewport } from './HomeFlowPrimitives';
import type { GallerySilkState } from './GallerySilkScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const GallerySilkScene3D = dynamic(
  () => import('./GallerySilkScene3D').then((mod) => mod.GallerySilkScene3D),
  { ssr: false, loading: () => null },
);

const galleryItems = [
  {
    number: '01',
    title: 'A quiet sitting corner',
    image: '/images/gallery/684714709.jpg',
    alt: 'Quiet sitting corner flooded with soft daylight inside Grace Suites',
    gridClass:
      'col-span-2 row-start-1 min-[701px]:col-span-1 min-[701px]:col-start-1 min-[701px]:row-start-1',
  },
  {
    number: '02',
    title: 'Balcony retreat',
    image: '/images/gallery/684714922.jpg',
    alt: 'Private furnished balcony retreat at Grace Suites Kanpur',
    gridClass:
      'col-start-1 row-start-2 min-[701px]:col-start-2 min-[701px]:row-start-1 min-[701px]:mt-[12%]',
  },
  {
    number: '03',
    title: 'Warm reception lounge',
    image: '/images/gallery/room9.jpg',
    alt: 'The inviting 24-hour reception lounge at Grace Suites',
    gridClass:
      'col-start-2 row-start-2 min-[701px]:col-start-1 min-[701px]:row-start-2 min-[701px]:mr-[12%]',
  },
  {
    number: '04',
    title: 'The botanical staircase',
    image: '/images/gallery/room6.jpg',
    alt: 'Sunlit atrium staircase lined with greenery inside Grace Suites',
    gridClass:
      'hidden min-[701px]:block min-[701px]:col-start-2 min-[701px]:row-start-2',
  },
] as const;

export function GraceGallerySection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const silkStateRef = useRef<GallerySilkState>({
    camX: -3.2,
    camZ: 9.8,
    activeIndex: 0,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const { shouldMount, isActive } = useNearViewport(trackRef, { disabled: reducedMotion });

  const images = useMemo(() => galleryItems.map((item) => item.image), []);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const nextIdx = p < 0.26 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
            silkStateRef.current.activeIndex = nextIdx;
            setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      tl.to(
        silkStateRef.current,
        {
          camX: 3.2,
          camZ: 9.2,
          duration: 1,
          ease: 'power1.inOut',
        },
        0,
      );
    }, track);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const selectBanner = (idx: number) => {
    setActiveIndex(idx);
    silkStateRef.current.activeIndex = idx;
    const trigger = triggerRef.current;
    if (trigger) {
      scrollWithLenis(trigger.start + ((trigger.end - trigger.start) * idx) / 3, 1.3);
    }
  };

  if (reducedMotion || webglFailed) {
    return (
      <section
        id="gallery"
        aria-labelledby="gallery-title"
        className="relative overflow-hidden bg-[#F5F2EB] py-[76px] text-[#29271F] min-[701px]:py-[clamp(76px,9vw,142px)]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 12% 8%, rgba(190, 166, 119, 0.14), transparent 34%)',
        }}
      >
        <div className="mx-auto w-[calc(100%-36px)] max-w-[1360px] min-[701px]:w-[min(1360px,calc(100%-clamp(36px,8vw,144px)))]">
          <div className="mb-12 flex items-center gap-3 text-[8px] font-medium uppercase leading-tight tracking-[0.19em] text-[#777267] min-[701px]:mb-[clamp(48px,6vw,86px)] min-[701px]:gap-[22px] min-[701px]:text-[10px]">
            <span className="whitespace-nowrap">A glimpse into Grace Suites</span>
            <span aria-hidden="true" className="h-px flex-1 bg-[#363025]/20" />
            <span className="hidden whitespace-nowrap min-[701px]:inline">
              THE GALLERY &nbsp;/&nbsp; KANPUR
            </span>
          </div>

          <div className="mb-[30px] block min-[701px]:mb-[clamp(34px,4vw,58px)] min-[701px]:flex min-[701px]:items-end min-[701px]:justify-between min-[701px]:gap-9">
            <div>
              <p className="mb-4 text-[10px] font-medium uppercase leading-snug tracking-[0.2em] text-[#A88A56]">
                Spaces to pause. Moments to remember.
              </p>
              <h2
                id="gallery-title"
                className="m-0 font-heading text-[clamp(48px,13vw,76px)] font-normal leading-[0.94] tracking-[-0.045em] min-[701px]:text-[clamp(48px,7.1vw,102px)] min-[701px]:tracking-[-0.055em]"
              >
                The feeling of <em className="font-normal text-[#A88A56]">Grace.</em>
              </h2>
            </div>
            <p className="mt-5 max-w-[330px] text-[13px] leading-[1.9] text-[#716D63] min-[701px]:mt-0 min-[701px]:mb-[5px] min-[701px]:mr-[1.5%] min-[701px]:max-w-[310px] min-[701px]:text-[14px]">
              Discover thoughtful spaces, warm welcomes and little details that make every stay feel
              special.
            </p>
          </div>

          <div className="grid grid-cols-2 grid-rows-[250px_205px] gap-[10px] min-[701px]:grid-cols-[1.12fr_0.88fr] min-[701px]:grid-rows-[clamp(230px,29vw,410px)_clamp(190px,22vw,310px)] min-[701px]:gap-[clamp(12px,1.5vw,22px)]">
            {galleryItems.map((item) => (
              <Link
                key={item.number}
                href="/gallery"
                aria-label={`Explore the gallery: ${item.title}`}
                className={`group relative isolate block min-h-0 overflow-hidden bg-[#C9C1B2] text-white no-underline ${item.gridClass}`}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 45vw"
                  className="object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(16,15,12,0.23),transparent_38%,rgba(16,15,12,0.56))]"
                />
                <span className="absolute inset-x-[14px] top-[14px] z-[2] flex items-center justify-between text-[10px] font-medium leading-none tracking-[0.14em] text-white/90">
                  <span>{item.number}</span>
                  <span aria-hidden="true">↗</span>
                </span>
                <span className="absolute inset-x-[14px] bottom-[16px] z-[2] font-heading text-[19px] font-normal leading-[1.1]">
                  {item.title}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-[clamp(28px,4vw,52px)] flex flex-col items-start justify-between gap-6 min-[701px]:flex-row min-[701px]:items-center">
            <p className="m-0 text-[11px] leading-[1.6] tracking-[0.04em] text-[#777267]">
              A closer look at the details of your stay.
            </p>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-[22px] border-b border-[#A88A56] pb-[9px] text-[10px] font-medium uppercase leading-[1.3] tracking-[0.16em] text-[#29271F] no-underline"
            >
              <span>Explore the gallery</span>
              <span aria-hidden="true" className="text-[17px] leading-[0.7]">
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const currentItem = galleryItems[activeIndex];

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className="relative bg-[#F5F2EB] text-[#29271F]"
    >
      <div ref={trackRef} className="relative h-[160svh] md:h-[210svh]">
        <div
          className="sticky top-0 flex h-[100svh] flex-col justify-center gap-4 overflow-hidden px-4 pt-14 pb-4 sm:gap-6 sm:px-10 sm:py-14 lg:justify-between lg:gap-4 lg:px-[8vw]"
          style={{
            background:
              'radial-gradient(ellipse at 12% 8%, rgba(190, 166, 119, 0.16), transparent 38%), #F5F2EB',
          }}
        >
          {/* Top editorial masthead (always clear above the gallery stage) */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] shrink-0">
            <div className="mb-2.5 flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#777267] sm:mb-4 sm:gap-4">
              <span className="whitespace-nowrap">A glimpse into Grace Suites</span>
              <span aria-hidden="true" className="h-px flex-1 bg-[#363025]/20" />
              <span className="hidden whitespace-nowrap sm:inline">THE GALLERY · KANPUR</span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <div>
                <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#A88A56]">
                  Spaces to pause. Moments to remember.
                </p>
                <h2
                  id="gallery-title"
                  className="mt-1.5 font-heading text-3xl font-normal leading-[0.94] tracking-[-0.04em] sm:mt-2 sm:text-6xl"
                >
                  The feeling of <em className="font-normal text-[#A88A56]">Grace.</em>
                </h2>
              </div>

              <p className="hidden max-w-[290px] text-xs leading-6 text-[#716D63] md:block">
                Discover thoughtful spaces, warm welcomes and little details that make every stay
                feel special.
              </p>
            </div>
          </div>

          {/* Dedicated unobstructed silk banners stage */}
          <div className="relative z-10 mx-auto aspect-square max-h-[48svh] w-full shrink-0 sm:aspect-[16/10] sm:max-h-[52svh] lg:aspect-auto lg:min-h-[180px] lg:max-h-none lg:flex-1">
            {shouldMount && (
              <GallerySilkScene3D
                stateRef={silkStateRef}
                active={isActive}
                images={images}
                onUnsupported={() => setWebglFailed(true)}
              />
            )}
          </div>

          {/* Bottom silk caption & interactive space pills */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] shrink-0 flex-wrap items-end justify-between gap-3 border-t border-[#363025]/15 pt-3.5 sm:gap-6 sm:pt-5">
            <div className="min-w-0 w-full sm:w-auto">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#A88A56] sm:text-[10px]">
                {currentItem.number} / 04 · Hover banners to ripple
              </span>
              <p className="mt-0.5 font-heading text-xl text-[#29271F] sm:mt-1 sm:text-3xl">
                {currentItem.title}
              </p>
              <div
                className="mt-2.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:flex sm:flex-wrap sm:gap-2"
                role="tablist"
                aria-label="Gallery spaces"
              >
                {galleryItems.map((item, idx) => {
                  const isCurrent = activeIndex === idx;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => selectBanner(idx)}
                      className={`truncate border px-2.5 py-1.5 text-left font-mono text-[9px] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#A88A56] sm:px-3 sm:py-1 sm:text-center sm:tracking-[0.18em] ${
                        isCurrent
                          ? 'border-[#A88A56] bg-[#29271F] text-[#F5F2EB]'
                          : 'border-[#363025]/25 bg-[#F5F2EB] text-[#716D63] hover:border-[#A88A56] hover:text-[#29271F]'
                      }`}
                    >
                      {item.number} · {item.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:flex-col sm:items-end sm:gap-2">
              <p className="hidden text-[11px] text-[#777267] sm:block">
                A closer look at the details of your stay.
              </p>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-3 border-b border-[#A88A56] pb-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#29271F] no-underline transition-colors hover:text-[#A88A56] sm:gap-4 sm:pb-2"
              >
                <span>Explore the gallery</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
