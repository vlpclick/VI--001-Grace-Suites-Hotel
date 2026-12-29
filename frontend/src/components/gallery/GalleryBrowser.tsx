'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Grid3X3, Sparkles, X } from 'lucide-react';
import { gsap } from 'gsap';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { prefersReducedMotion } from '@/lib/motion';
import { CATEGORIES, PHOTOS, serif, type Photo } from './gallery-data';
import { cn } from '@/lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;
const focusRing =
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]';

function getBentoSpan(index: number, photo: Photo): string {
  if (photo.featured) {
    return 'sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[280px] sm:min-h-[360px] lg:min-h-0';
  }
  if (photo.ratio < 0.8) {
    return 'lg:col-span-4 lg:row-span-2 min-h-[320px] lg:min-h-0';
  }
  return index % 5 === 0
    ? 'lg:col-span-6 lg:row-span-1 min-h-[240px] lg:min-h-0'
    : 'lg:col-span-4 lg:row-span-1 min-h-[240px] lg:min-h-0';
}

/* ---------------------------- Tile ---------------------------- */

function BentoTile({
  photo,
  index,
  onOpen,
}: {
  photo: Photo;
  index: number;
  onOpen: (id: string) => void;
}) {
  return (
    <li className={cn('gallery-bento-item flex', getBentoSpan(index, photo))}>
      <SpotlightCard
        spotlightColor="rgba(198, 161, 91, 0.2)"
        className="flex w-full border border-[#C6A15B]/25 bg-[#120e0b] transition-colors hover:border-[#E4CC96]/65"
      >
        <button
          type="button"
          onClick={() => onOpen(photo.id)}
          aria-label={`View photo: ${photo.title}`}
          className={cn('group relative block h-full w-full overflow-hidden text-left', focusRing)}
        >
          <motion.div layoutId={`img-${photo.id}`} className="h-full w-full overflow-hidden">
            <img
              src={photo.src}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          </motion.div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95"
            aria-hidden="true"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 border border-[#E4CC96]/30 bg-[#080808]/60 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#E4CC96] backdrop-blur-sm"
          >
            {String(index + 1).padStart(2, '0')} · {photo.category}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 bottom-3.5 grid size-8 place-items-center border border-[#C6A15B]/45 bg-[#080808]/60 text-[#E4CC96] opacity-0 transition-all duration-300 group-hover:opacity-100"
          >
            <ArrowUpRight className="size-3.5" />
          </span>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-14 sm:p-5 sm:pr-16">
            <span className={cn(serif, 'block text-xl text-[#fffdf8] sm:text-2xl')}>
              {photo.title}
            </span>
          </span>
        </button>
      </SpotlightCard>
    </li>
  );
}

/* ----------------------------- Viewer ------------------------------ */

function Lightbox({
  items,
  index,
  morph,
  onClose,
  onNav,
}: {
  items: Photo[];
  index: number;
  morph: string | null;
  onClose: () => void;
  onNav: (dir: 1 | -1) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const photo = items[index];

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowRight') onNav(1);
    else if (e.key === 'ArrowLeft') onNav(-1);
    else if (e.key === 'Tab') {
      const els = root.current?.querySelectorAll<HTMLElement>('button');
      if (!els?.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  const round =
    'grid size-11 flex-none place-items-center border border-primary/45 text-foreground transition-colors hover:border-primary hover:text-[var(--grace-gold-light)] ' +
    focusRing;

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      data-lenis-prevent
      onKeyDown={onKeyDown}
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
    >
      <div className="flex items-center justify-between px-[5vw] py-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E4CC96]" aria-live="polite">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} · {photo.category}
        </p>
        <button
          ref={closeBtn}
          type="button"
          aria-label="Close viewer"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className={round}
        >
          <X className="size-5" strokeWidth={1.4} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center gap-3 px-[3vw] md:gap-8">
        <button
          type="button"
          aria-label="Previous photo"
          onClick={(e) => {
            e.stopPropagation();
            onNav(-1);
          }}
          className={round}
        >
          <ChevronLeft className="size-5" strokeWidth={1.4} />
        </button>

        <motion.img
          key={photo.id}
          layoutId={morph === photo.id ? `img-${photo.id}` : undefined}
          src={photo.full}
          alt={photo.alt}
          onClick={(e) => e.stopPropagation()}
          initial={morph === photo.id ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease }}
          className="max-h-[70svh] min-w-0 max-w-[calc(100vw-8.5rem)] border border-[#C6A15B]/30 object-contain md:max-w-[min(1100px,calc(100vw-14rem))]"
        />

        <button
          type="button"
          aria-label="Next photo"
          onClick={(e) => {
            e.stopPropagation();
            onNav(1);
          }}
          className={round}
        >
          <ChevronRight className="size-5" strokeWidth={1.4} />
        </button>
      </div>

      <div className="px-[5vw] py-6 text-center">
        <p className={cn(serif, 'text-2xl text-[#fffdf8]')}>{photo.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{photo.alt}</p>
      </div>
    </motion.div>
  );
}

/* ----------------------------- Spatial Canvas ----------------------------- */

const SPATIAL_OFFSETS = [
  { top: '4%', left: '6%', width: 'w-[240px] sm:w-[290px]', depth: 18 },
  { top: '8%', left: '54%', width: 'w-[210px] sm:w-[250px]', depth: 28 },
  { top: '18%', left: '30%', width: 'w-[260px] sm:w-[320px]', depth: 12 },
  { top: '34%', left: '72%', width: 'w-[200px] sm:w-[240px]', depth: 24 },
  { top: '40%', left: '8%', width: 'w-[220px] sm:w-[260px]', depth: 20 },
  { top: '50%', left: '44%', width: 'w-[250px] sm:w-[300px]', depth: 15 },
  { top: '65%', left: '14%', width: 'w-[210px] sm:w-[245px]', depth: 26 },
  { top: '68%', left: '66%', width: 'w-[230px] sm:w-[270px]', depth: 18 },
  { top: '26%', left: '60%', width: 'w-[180px] sm:w-[210px]', depth: 32 },
  { top: '76%', left: '40%', width: 'w-[220px] sm:w-[260px]', depth: 22 },
  { top: '12%', left: '78%', width: 'w-[190px] sm:w-[220px]', depth: 26 },
  { top: '56%', left: '80%', width: 'w-[180px] sm:w-[210px]', depth: 30 },
] as const;

function SpatialView({
  items,
  onOpen,
}: {
  items: Photo[];
  onOpen: (id: string) => void;
}) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const spatialItems = items.slice(0, SPATIAL_OFFSETS.length);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.spatial-card', {
        scale: 0.55,
        autoAlpha: 0,
        duration: 0.85,
        stagger: { amount: 0.4, from: 'center' },
        ease: 'expo.out',
      });
    }, field);

    const cards = Array.from(field.querySelectorAll<HTMLElement>('.spatial-card'));
    const xSetters = cards.map((card) => gsap.quickTo(card, 'x', { duration: 0.6, ease: 'power3.out' }));
    const ySetters = cards.map((card) => gsap.quickTo(card, 'y', { duration: 0.6, ease: 'power3.out' }));

    const handleMove = (e: PointerEvent) => {
      const rect = field.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      cards.forEach((card, idx) => {
        const depth = Number(card.dataset.depth ?? '18');
        xSetters[idx]?.(nx * depth * -2.2);
        ySetters[idx]?.(ny * depth * -2.2);
      });
    };

    field.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      field.removeEventListener('pointermove', handleMove);
      ctx.revert();
    };
  }, [items]);

  return (
    <div
      ref={fieldRef}
      className="relative mx-auto max-w-[1380px] overflow-hidden border border-[#C6A15B]/20 bg-[radial-gradient(circle_at_50%_45%,rgba(198,161,91,0.08),transparent_68%)] px-4 py-8 md:h-[920px] md:p-0"
    >
      <p className="pointer-events-none mb-6 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-[#E4CC96]/65 md:absolute md:top-5 md:left-1/2 md:z-20 md:-translate-x-1/2">
        Move cursor to drift · Click any room to inspect
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:block">
        {spatialItems.map((photo, idx) => {
          const slot = SPATIAL_OFFSETS[idx];
          return (
            <button
              key={photo.id}
              type="button"
              data-depth={slot.depth}
              onClick={() => onOpen(photo.id)}
              aria-label={`Inspect photo: ${photo.title}`}
              style={{ top: slot.top, left: slot.left }}
              className={cn(
                'spatial-card group relative block overflow-hidden border border-[#C6A15B]/30 bg-[#120e0b] text-left shadow-[0_24px_55px_rgb(0_0_0/55%)] transition-colors duration-300 hover:z-30 hover:border-[#E4CC96] md:absolute',
                slot.width,
                focusRing,
              )}
            >
              <div style={{ aspectRatio: photo.ratio }} className="w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div>
                  <span className="block font-mono text-[8px] uppercase tracking-[0.2em] text-[#E4CC96]">
                    {photo.category}
                  </span>
                  <span className={cn(serif, 'block text-lg text-[#FFFDF8]')}>{photo.title}</span>
                </div>
                <ArrowUpRight className="size-3.5 shrink-0 text-[#E4CC96]" aria-hidden />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------- Browser ----------------------------- */

export function GalleryBrowser() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'space'>('grid');
  const [openId, setOpenId] = useState<string | null>(null);
  const [morph, setMorph] = useState<string | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const items = filter === 'All' ? PHOTOS : PHOTOS.filter((p) => p.category === filter);
  const index = openId ? items.findIndex((p) => p.id === openId) : -1;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || viewMode !== 'grid' || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.gallery-bento-item', {
        scale: 0.9,
        autoAlpha: 0,
        y: 20,
        duration: 0.55,
        stagger: { amount: 0.25, from: 'center' },
        ease: 'expo.out',
      });
    }, grid);
    return () => ctx.revert();
  }, [filter, viewMode]);

  function open(id: string) {
    setMorph(id);
    setOpenId(id);
  }
  function nav(dir: 1 | -1) {
    const next = items[(index + dir + items.length) % items.length];
    setMorph(null);
    setOpenId(next.id);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="sticky top-0 z-20 border-y border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-[6vw] py-3">
          <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-x-7 gap-y-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={cn(
                  'relative py-2 text-xs uppercase tracking-[0.18em] transition-colors',
                  filter === c ? 'text-[var(--grace-gold-light)]' : 'text-muted-foreground hover:text-foreground',
                  focusRing,
                )}
              >
                {c}
                {filter === c && (
                  <motion.span
                    layoutId="gallery-filter-line"
                    className="absolute inset-x-0 -bottom-px h-px bg-primary"
                    transition={{ duration: 0.35, ease }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] sm:block">
              {String(items.length).padStart(2, '0')} {items.length === 1 ? 'frame' : 'frames'}
            </p>
            <div
              role="group"
              aria-label="Gallery layout view"
              className="inline-flex border border-[#C6A15B]/35 bg-[#080808] p-0.5 text-[9px] uppercase tracking-[0.2em]"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'space'}
                onClick={() => setViewMode('space')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors',
                  viewMode === 'space'
                    ? 'bg-[#C6A15B] font-medium text-[#080808]'
                    : 'text-[#AAA398] hover:text-[#F4F0E8]',
                )}
              >
                <Sparkles className="size-3" aria-hidden /> Space
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors',
                  viewMode === 'grid'
                    ? 'bg-[#C6A15B] font-medium text-[#080808]'
                    : 'text-[#AAA398] hover:text-[#F4F0E8]',
                )}
              >
                <Grid3X3 className="size-3" aria-hidden /> Grid
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="px-[6vw] py-[clamp(36px,5vw,64px)]">
        {viewMode === 'space' ? (
          <SpatialView key={`space-${filter}`} items={items} onOpen={open} />
        ) : (
          <ul
            ref={gridRef}
            key={`grid-${filter}`}
            className="mx-auto grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-12 lg:auto-rows-[250px]"
          >
            {items.map((p, idx) => (
              <BentoTile key={p.id} photo={p} index={idx} onOpen={open} />
            ))}
          </ul>
        )}
      </section>

      <AnimatePresence>
        {index >= 0 && (
          <Lightbox
            key="viewer"
            items={items}
            index={index}
            morph={morph}
            onClose={() => setOpenId(null)}
            onNav={nav}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
