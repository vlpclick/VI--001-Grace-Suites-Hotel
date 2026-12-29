'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PHOTOS, serif } from './gallery-data';
import { EASE_LUXURY, useReducedMotionFlag } from '@/lib/motion';
import { cn } from '@/lib/utils';

const STAGE_ITEMS = PHOTOS.slice(0, 10);

/** Compute shortest signed circular offset around the deck so left/right wings stay balanced. */
function getWrappedOffset(index: number, activeIndex: number, length: number): number {
  let diff = index - activeIndex;
  const half = length / 2;
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export function GalleryStrip() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotionFlag();
  const total = STAGE_ITEMS.length;

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  return (
    <section
      aria-label="Featured Grace Suites showcase stage"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative overflow-hidden border-y border-white/10 bg-[#0d0c0a] py-14 select-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96] sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(198,161,91,0.12),transparent_68%)]"
      />

      {/* 3D-fanned Coverflow deck stage */}
      <div className="relative mx-auto flex h-[310px] w-full max-w-[1440px] items-center justify-center sm:h-[420px] lg:h-[480px]">
        {STAGE_ITEMS.map((photo, idx) => {
          const offset = getWrappedOffset(idx, activeIndex, total);
          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 3;
          const isCenter = offset === 0;

          if (!isVisible) return null;

          const scale = Math.max(0.64, 1 - absOffset * 0.11);
          const rotateDeg = offset * 2.8;
          const opacity = isCenter ? 1 : Math.max(0.28, 1 - absOffset * 0.24);
          const zIndex = 40 - absOffset * 8;

          return (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => {
                if (!isCenter) setActiveIndex(idx);
              }}
              aria-label={isCenter ? `${photo.title}` : `Focus photo: ${photo.title}`}
              aria-current={isCenter ? 'true' : undefined}
              initial={false}
              animate={
                reducedMotion
                  ? {
                      x: `${offset * 52}%`,
                      scale,
                      opacity: isCenter ? 1 : 0.45,
                      zIndex,
                    }
                  : {
                      x: `${offset * 46}%`,
                      y: absOffset * 12,
                      scale,
                      rotate: rotateDeg,
                      opacity,
                      zIndex,
                    }
              }
              transition={{
                duration: reducedMotion ? 0.2 : 0.68,
                ease: EASE_LUXURY,
              }}
              drag={isCenter && !reducedMotion ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55 || info.velocity.x < -300) step(1);
                else if (info.offset.x > 55 || info.velocity.x > 300) step(-1);
              }}
              style={{ zIndex }}
              className={cn(
                'group absolute w-[78vw] max-w-[660px] overflow-hidden border bg-[#191714] text-left shadow-[0_30px_80px_rgb(0_0_0/78%)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96] sm:w-[62vw] lg:w-[620px]',
                isCenter
                  ? 'cursor-grab border-[#C6A15B]/60 active:cursor-grabbing'
                  : 'cursor-pointer border-white/15 hover:border-[#C6A15B]/45',
              )}
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#080808]">
                <img
                  src={photo.src}
                  alt={isCenter ? photo.alt : ''}
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#191714] px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="min-w-0">
                  <p className={cn(serif, 'truncate text-base text-[#FFFDF8] sm:text-lg')}>
                    {photo.title}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E4CC96]">
                  {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {photo.category}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Centered Prev / Next deck controls */}
      <div className="relative z-40 mt-6 flex items-center justify-center gap-2.5 sm:mt-8">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous showcase photo"
          className="grid size-10 place-items-center border border-[#C6A15B]/35 bg-[#191714] text-[#E4CC96] transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
        >
          <ChevronLeft className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next showcase photo"
          className="grid size-10 place-items-center border border-[#C6A15B]/35 bg-[#191714] text-[#E4CC96] transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
        >
          <ChevronRight className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      </div>
    </section>
  );
}
