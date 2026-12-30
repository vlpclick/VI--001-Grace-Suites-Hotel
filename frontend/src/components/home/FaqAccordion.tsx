'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { FaqItem } from './home-data';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  const reduce = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <ul className="border-b border-white/10 [perspective:1100px]">
        {items.map((it, i) => {
          const isOpen = open === i;
          const id = `${base}-${i}`;
          const indexLabel = String(i + 1).padStart(2, '0');

          return (
            <motion.li
              key={it.q}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: Math.min(i, 4) * 0.05, ease }}
              className="relative"
            >
              <motion.span
                aria-hidden="true"
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={reduce ? undefined : { scaleX: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.85, delay: Math.min(i, 4) * 0.04 + 0.06, ease }}
                className={cn(
                  'absolute inset-x-0 top-0 h-px origin-left transition-colors duration-300',
                  isOpen ? 'bg-[#C6A15B]/65' : 'bg-white/15',
                )}
              />

              <h3>
                <button
                  id={`${id}-q`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-a`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left transition-transform duration-300 hover:translate-x-1 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)] motion-reduce:hover:translate-x-0"
                >
                  <span className="flex items-baseline gap-4">
                    <span
                      className={cn(
                        'font-mono text-[10px] tracking-[0.18em] transition-colors',
                        isOpen ? 'text-[#E4CC96]' : 'text-[#C6A15B]/55 group-hover:text-[#E4CC96]',
                      )}
                    >
                      {indexLabel}
                    </span>
                    <span
                      className={cn(
                        serif,
                        'text-xl transition-colors duration-300 md:text-2xl',
                        isOpen
                          ? 'text-[var(--grace-gold-light)]'
                          : 'text-foreground group-hover:text-[var(--grace-gold-light)]',
                      )}
                    >
                      {it.q}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-9 flex-none place-items-center rounded-full border transition-all duration-300',
                      isOpen
                        ? 'rotate-45 border-primary bg-primary text-primary-foreground shadow-[0_0_20px_rgba(198,161,91,0.3)]'
                        : 'border-white/20 text-primary group-hover:border-primary',
                    )}
                  >
                    <Plus className="size-4" strokeWidth={1.5} />
                  </span>
                </button>
              </h3>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`${id}-a`}
                    role="region"
                    aria-labelledby={`${id}-q`}
                    initial={
                      reduce ? { height: 0, opacity: 0 } : { height: 0, opacity: 0, rotateX: -24 }
                    }
                    animate={
                      reduce ? { height: 'auto', opacity: 1 } : { height: 'auto', opacity: 1, rotateX: 0 }
                    }
                    exit={
                      reduce ? { height: 0, opacity: 0 } : { height: 0, opacity: 0, rotateX: -16 }
                    }
                    transition={{ duration: reduce ? 0 : 0.48, ease }}
                    style={{ transformOrigin: 'top center' }}
                    className="overflow-hidden"
                  >
                    <div className="mb-6 ml-8 max-w-[58ch] border-l-2 border-[#C6A15B]/60 bg-[#14100b] py-5 pl-5 pr-5 text-[15px] leading-7 text-muted-foreground shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
                      <p>{it.a}</p>
                      {it.link && (
                        <Link
                          href={it.link.href}
                          className="mt-3 inline-block text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]"
                        >
                          {it.link.label}
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </MotionConfig>
  );
}
