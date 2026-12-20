'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { inr } from './suite-types';

/** On phones the booking card is far down the page, so a slim bar follows you once you scroll past the photos. */
export function MobileBookBar({ name, price, href }: { name: string; price: number; href: string }) {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => setShow(v > 700));

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-primary/40 bg-[#0e0b08]/95 px-5 py-3 backdrop-blur-md lg:hidden"
        >
          <div>
            <p className="text-xs text-muted-foreground">{name}</p>
            <p className="font-[family-name:var(--font-display,Georgia,serif)] text-xl text-[var(--grace-gold-light)]">
              {inr(price)} <span className="font-sans text-xs text-muted-foreground">/ night</span>
            </p>
          </div>
          <Link
            href={href}
            className="inline-flex h-11 items-center border border-primary bg-primary px-6 text-[10px] tracking-[0.16em] text-primary-foreground uppercase"
          >
            Request
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
