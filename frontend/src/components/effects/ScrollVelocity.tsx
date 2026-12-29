'use client';

import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useReducedMotionFlag } from '@/lib/motion';

function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  if (range === 0) return min;
  return ((((value - min) % range) + range) % range) + min;
}

interface VelocityRowProps {
  text: string;
  baseVelocity: number;
  className?: string;
}

function VelocityRow({ text, baseVelocity, className = '' }: VelocityRowProps) {
  const reducedMotion = useReducedMotionFlag();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4.5], {
    clamp: false,
  });

  const copyRef = useRef<HTMLSpanElement>(null);
  const [copyWidth, setCopyWidth] = useState(0);
  const directionFactor = useRef<number>(1);

  useEffect(() => {
    const updateWidth = () => {
      if (copyRef.current) {
        setCopyWidth(copyRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [text]);

  const x = useTransform(baseX, (v) => {
    if (copyWidth === 0) return '0px';
    return `${wrap(-copyWidth, 0, v)}px`;
  });

  useAnimationFrame((_, delta) => {
    if (reducedMotion || copyWidth === 0) return;

    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }
    moveBy += directionFactor.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="relative overflow-hidden whitespace-nowrap select-none">
      <motion.div className="inline-flex will-change-transform" style={reducedMotion ? undefined : { x }}>
        {Array.from({ length: 6 }).map((_, index) => (
          <span
            key={index}
            ref={index === 0 ? copyRef : undefined}
            aria-hidden={index > 0 || undefined}
            className={`inline-block shrink-0 pr-8 ${className}`}
          >
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

interface ScrollVelocityProps {
  texts: readonly string[];
  velocity?: number;
  className?: string;
}

export function ScrollVelocity({
  texts,
  velocity = 42,
  className = '',
}: ScrollVelocityProps) {
  return (
    <div className="grid gap-1 overflow-hidden">
      {texts.map((text, index) => (
        <VelocityRow
          key={`${text}-${index}`}
          text={text}
          baseVelocity={index % 2 === 0 ? -velocity : velocity}
          className={className}
        />
      ))}
    </div>
  );
}
