'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { FaqItem } from './home-faq-data';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  const reduce = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <ul className="border-b border-white/10">
        {items.map((it, i) => {
          const isOpen = open === i;
          const id = `${base}-${i}`;
          return (
            <motion.li
              key={it.q}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: Math.min(i, 4) * 0.06, ease }}
              className="relative"
            >
              <motion.span
                aria-hidden
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 1, delay: Math.min(i, 4) * 0.06 + 0.1, ease }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-white/15"
              />

              <h3>
                <button
                  id={`${id}-q`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-a`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
                >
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
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-9 flex-none place-items-center rounded-full border transition-all duration-300',
                      isOpen
                        ? 'rotate-45 border-primary bg-primary text-primary-foreground'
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
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease }}
                    className="overflow-hidden"
                  >
                    <div className="max-w-[60ch] pb-7 text-[15px] leading-7 text-muted-foreground">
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
