'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotionFlag } from '@/lib/motion';

interface MagnetProps {
  children: ReactNode;
  className?: string;
  padding?: number;
  strength?: number;
  disabled?: boolean;
}

export function Magnet({
  children,
  className,
  padding = 48,
  strength = 4,
  disabled = false,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionFlag();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (disabled || reducedMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    function handleMove(event: MouseEvent) {
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = Math.abs(centerX - event.clientX);
      const distY = Math.abs(centerY - event.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        setActive(true);
        setOffset({
          x: (event.clientX - centerX) / strength,
          y: (event.clientY - centerY) / strength,
        });
      } else if (active) {
        setActive(false);
        setOffset({ x: 0, y: 0 });
      }
    }

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [active, disabled, padding, reducedMotion, strength]);

  const hasOffset = active || offset.x !== 0 || offset.y !== 0;

  return (
    <div
      ref={ref}
      className={cn('inline-block', className)}
      style={
        hasOffset
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition: active
                ? 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }
          : {
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }
      }
    >
      {children}
    </div>
  );
}
