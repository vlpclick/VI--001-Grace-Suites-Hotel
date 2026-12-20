'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, LayoutGrid, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { inr } from './suite-types';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;
type Img = { src: string; alt: string };

const focusIn = 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]';
const round =
  'grid size-11 flex-none place-items-center border border-primary/45 text-foreground transition-colors hover:border-primary hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]';

/* ----------------------------- Viewer ----------------------------- */

function Viewer({ images, index, morph, name, onClose, onNav }: { images: Img[]; index: number; morph: number | null; name: string; onClose: () => void; onNav: (d: 1 | -1) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const im = images[index];

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const html = document.documentElement;
    const o = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = o;
      prev?.focus();
    };
  }, []);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowRight') onNav(1);
    else if (e.key === 'ArrowLeft') onNav(-1);
    else if (e.key === 'Tab') {
      const els = root.current?.querySelectorAll<HTMLElement>('button');
      if (!els?.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos`}
      data-lenis-prevent
      onKeyDown={onKey}
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
    >
      <div className="flex items-center justify-between px-[5vw] py-4">
        <p aria-live="polite" className="text-sm text-muted-foreground">{index + 1} of {images.length}</p>
        <button ref={closeBtn} type="button" aria-label="Close photos" onClick={(e) => { e.stopPropagation(); onClose(); }} className={round}>
          <X className="size-5" strokeWidth={1.4} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center gap-3 px-[3vw] md:gap-8">
        <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onNav(-1); }} className={round}>
          <ChevronLeft className="size-5" strokeWidth={1.4} />
        </button>
        <motion.img
          key={index}
          layoutId={morph === index ? `suite-img-${index}` : undefined}
          src={im.src}
          alt={im.alt}
          onClick={(e) => e.stopPropagation()}
          initial={morph === index ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease }}
          className="max-h-[78svh] min-w-0 max-w-[calc(100vw-8.5rem)] object-contain md:max-w-[min(1200px,calc(100vw-14rem))]"
        />
        <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onNav(1); }} className={round}>
          <ChevronRight className="size-5" strokeWidth={1.4} />
        </button>
      </div>
      <div className="h-8" />
    </motion.div>
  );
}

/* ------------------------------ Tile ------------------------------ */

function Tile({ im, idx, delay, className, onOpen }: { im: Img; idx: number; delay: number; className?: string; onOpen: (i: number) => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(idx)}
      aria-label={`View photo ${idx + 1}: ${im.alt}`}
      initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }}
      animate={{ clipPath: 'inset(0% 0 0 0)' }}
      transition={{ duration: 1, delay, ease }}
      className={cn('group relative block overflow-hidden bg-card', focusIn, className)}
    >
      <motion.div layoutId={`suite-img-${idx}`} className="h-full w-full overflow-hidden">
        <img src={im.src} alt="" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
      </motion.div>
    </motion.button>
  );
}

/* ----------------------------- Gallery ----------------------------- */

export function SuiteGallery({ name, priceSingle, images, backHref = '/suites' }: { name: string; priceSingle: number; images: Img[]; backHref?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [morph, setMorph] = useState<number | null>(null);
  const n = images.length;

  const openAt = (i: number) => { setMorph(i); setOpen(i); };
  const nav = (d: 1 | -1) => { setMorph(null); setOpen((v) => (v === null ? v : (v + d + n) % n)); };

  const mosaic = n >= 3 ? 'md:grid-cols-3 md:grid-rows-2' : n === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1';

  return (
    <MotionConfig reducedMotion="user">
      <section className="px-[6vw] pt-8 pb-2 md:pt-10">
        <div className="mx-auto max-w-6xl">
          <Link href={backHref} className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-[var(--grace-gold-light)]">
            <ArrowLeft className="size-4" aria-hidden /> All suites
          </Link>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-8 md:pb-10">
            <h1 className={cn(serif, 'text-[clamp(44px,7vw,92px)] leading-[1] font-normal tracking-tight text-[#fffdf8]')}>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span className="block" initial={reduce ? false : { y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.95, ease }}>
                  {name}
                </motion.span>
              </span>
            </h1>
            <p className={cn(serif, 'text-2xl text-[var(--grace-gold-light)]')}>
              From {inr(priceSingle)} <span className="font-sans text-sm text-muted-foreground">per night</span>
            </p>
          </div>

          <div className="relative">
            <div className={cn('hidden h-[min(62svh,560px)] gap-3 md:grid', mosaic)}>
              {images.slice(0, 3).map((im, i) => (
                <Tile
                  key={im.src}
                  im={im}
                  idx={i}
                  delay={0.15 + i * 0.12}
                  onOpen={openAt}
                  className={n >= 3 && i === 0 ? 'col-span-2 row-span-2' : undefined}
                />
              ))}
            </div>

            {n > 1 && (
              <button
                type="button"
                onClick={() => openAt(0)}
                className="absolute right-4 bottom-4 z-10 hidden items-center gap-2 border border-white/25 bg-black/60 px-4 py-2.5 text-sm text-[#fffdf8] backdrop-blur-md transition hover:border-primary hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)] md:inline-flex"
              >
                <LayoutGrid className="size-4" aria-hidden /> Show all {n} photos
              </button>
            )}

            <ul className="-mx-[6vw] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[6vw] [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
              {images.map((im, i) => (
                <li key={im.src} className="w-[84vw] flex-none snap-center">
                  <button type="button" onClick={() => openAt(i)} aria-label={`View photo ${i + 1} of ${n}`} className={cn('block aspect-[4/3] w-full overflow-hidden', focusIn)}>
                    <img src={im.src} alt={im.alt} className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {open !== null && <Viewer key="viewer" images={images} index={open} morph={morph} name={name} onClose={() => setOpen(null)} onNav={nav} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
