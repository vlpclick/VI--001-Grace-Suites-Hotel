'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotionFlag } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
}

const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };

export function TiltedCard({
  children,
  className,
  maxTilt = 7,
  scaleOnHover = 1.015,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionFlag();
  const rotateX = useSpring(useMotionValue(0), springConfig);
  const rotateY = useSpring(useMotionValue(0), springConfig);
  const scale = useSpring(useMotionValue(1), springConfig);

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (reducedMotion || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = event.clientX - rect.left - rect.width / 2;
    const offsetY = event.clientY - rect.top - rect.height / 2;
    rotateX.set((-offsetY / (rect.height / 2)) * maxTilt);
    rotateY.set((offsetX / (rect.width / 2)) * maxTilt);
  }

  function handleMouseEnter() {
    if (reducedMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    scale.set(scaleOnHover);
  }

  function handleMouseLeave() {
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
  }

  return (
    <div className={cn('[perspective:900px]', className)}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={reducedMotion ? undefined : { rotateX, rotateY, scale, transformStyle: 'preserve-3d' }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
