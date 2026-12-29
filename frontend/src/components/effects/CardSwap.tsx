'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_LUXURY, useReducedMotionFlag } from '@/lib/motion';

export interface SwapCardItem {
  title: string;
  caption: string;
  image: string;
}

interface CardSwapProps {
  cards: readonly SwapCardItem[];
  intervalMs?: number;
}

/** React Bits–style interactive stacked CardSwap deck. */
export function CardSwap({ cards, intervalMs = 4200 }: CardSwapProps) {
  const [frontIndex, setFrontIndex] = useState(0);
  const reducedMotion = useReducedMotionFlag();

  useEffect(() => {
    if (cards.length <= 1) return;
    const timer = window.setInterval(() => {
      setFrontIndex((prev) => (prev + 1) % cards.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [cards.length, intervalMs]);

  if (cards.length === 0) return null;

  return (
    <div className="relative mt-8 h-[280px] w-full max-w-[340px] select-none sm:h-[310px]">
      {cards.map((card, index) => {
        const offset = (index - frontIndex + cards.length) % cards.length;
        const isFront = offset === 0;

        return (
          <motion.button
            key={card.title}
            type="button"
            onClick={() => setFrontIndex((prev) => (prev + 1) % cards.length)}
            aria-label={`Cycle photo deck: ${card.title}`}
            initial={false}
            animate={
              reducedMotion
                ? { opacity: isFront ? 1 : 0, zIndex: cards.length - offset }
                : {
                    y: offset * 14,
                    x: offset * 12,
                    scale: 1 - offset * 0.055,
                    rotate: offset === 0 ? 0 : offset === 1 ? 2.5 : -2,
                    opacity: offset > 2 ? 0 : 1 - offset * 0.16,
                    zIndex: cards.length - offset,
                  }
            }
            transition={{ duration: reducedMotion ? 0.25 : 0.65, ease: EASE_LUXURY }}
            className="absolute inset-0 overflow-hidden border border-[#C6A15B]/45 bg-[#120e0b] text-left shadow-[0_20px_50px_rgb(0_0_0/55%)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${card.image}")` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/25 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]">
                  0{index + 1} / 0{cards.length}
                </p>
                <p className="mt-1 font-heading text-lg text-[#FFFDF8]">{card.title}</p>
                <p className="text-[11px] text-[#F4F0E8]/70">{card.caption}</p>
              </div>
              <span className="border border-[#C6A15B]/50 px-2 py-0.5 text-[8px] uppercase tracking-[0.16em] text-[#E4CC96]">
                Next
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
