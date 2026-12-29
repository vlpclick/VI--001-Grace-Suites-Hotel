'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { EASE_LUXURY, useReducedMotionFlag } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface BlurTextProps {
  text: string;
  className?: string;
  delayStep?: number;
}

export function BlurText({ text, className, delayStep = 0.06 }: BlurTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reducedMotion = useReducedMotionFlag();
  const words = text.split(' ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={ref} className={cn('inline-flex flex-wrap gap-x-[0.26em]', className)}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ filter: 'blur(8px)', opacity: 0, y: 12 }}
          animate={
            inView
              ? { filter: 'blur(0px)', opacity: 1, y: 0 }
              : { filter: 'blur(8px)', opacity: 0, y: 12 }
          }
          transition={{
            duration: 0.55,
            delay: index * delayStep,
            ease: EASE_LUXURY,
          }}
          className="inline-block will-change-[transform,filter,opacity]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}
