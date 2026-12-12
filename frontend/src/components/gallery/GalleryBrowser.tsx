'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CATEGORIES, PHOTOS, serif, type Photo } from './gallery-data';
import { cn } from '@/lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;
const focusRing =
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]';

/* ---------------------------- Thumbnail ---------------------------- */

function Tile({ photo, onOpen }: { photo: Photo; onOpen: (id: string) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  // The photo settles from slightly zoomed to its true size as it scrolls into the screen
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);

  return (
    <li className="mb-4 break-inside-avoid">
      <button
        ref={ref}
        type="button"
        onClick={() => onOpen(photo.id)}
        aria-label={`View photo: ${photo.title}`}
        className={cn('group relative block w-full overflow-hidden text-left', focusRing)}
      >
        <motion.div
          layoutId={`img-${photo.id}`}
          style={{ aspectRatio: photo.ratio }}
          className="overflow-hidden bg-card"
        >
          <motion.img
            src={photo.src}
            alt=""
            loading="lazy"
            style={{ scale }}
            className="h-full w-full object-cover"
          />
        </motion.div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-[linear-gradient(0deg,rgb(8_8_8/80%),transparent)] p-4 pt-12 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <span className={cn(serif, 'block text-lg text-[#fffdf8]')}>{photo.title}</span>
        </span>
      </button>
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

  // Move focus in, lock page scroll, and put focus back on the thumbnail when closing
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
      // Keep Tab inside the viewer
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
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {index + 1} of {items.length}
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
          className="max-h-[70svh] min-w-0 max-w-[calc(100vw-8.5rem)] object-contain md:max-w-[min(1100px,calc(100vw-14rem))]"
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
        <p className="mt-1 text-sm text-muted-foreground">{photo.category}</p>
      </div>
    </motion.div>
  );
}

/* ----------------------------- Browser ----------------------------- */

export function GalleryBrowser() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [morph, setMorph] = useState<string | null>(null);

  const items = filter === 'All' ? PHOTOS : PHOTOS.filter((p) => p.category === filter);
  const index = openId ? items.findIndex((p) => p.id === openId) : -1;

  function open(id: string) {
    setMorph(id); // the first photo grows out of its thumbnail
    setOpenId(id);
  }
  function nav(dir: 1 | -1) {
    const next = items[(index + dir + items.length) % items.length];
    setMorph(null); // later photos simply fade
    setOpenId(next.id);
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Filters stay in reach while you scroll */}
      <div className="sticky top-0 z-20 border-y border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-[6vw] py-3">
          <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-x-7 gap-y-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={cn(
                  'relative py-2 text-sm transition-colors',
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
          <p className="hidden text-sm text-muted-foreground sm:block">
            {items.length} {items.length === 1 ? 'photo' : 'photos'}
          </p>
        </div>
      </div>

      <section className="px-[6vw] py-[clamp(32px,4vw,56px)]">
        <motion.ul
          key={filter}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease }}
          className="mx-auto max-w-6xl columns-1 gap-4 sm:columns-2 lg:columns-3"
        >
          {items.map((p) => (
            <Tile key={p.id} photo={p} onOpen={open} />
          ))}
        </motion.ul>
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
