'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotionFlag } from '@/lib/motion';

interface LightRaysProps {
  className?: string;
  color?: string;
}

/** React Bits–inspired subtle golden volumetric light rays tracking pointer angle. */
export function LightRays({
  className = '',
  color = 'rgba(228, 204, 150, 0.16)',
}: LightRaysProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionFlag();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reducedMotion) return;

    const handleMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      host.style.setProperty('--ray-shift', `${(ratio * 14).toFixed(2)}deg`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion]);

  const rays = [
    { left: '14%', width: '16%', angle: -18, delay: '0s', opacity: 0.7 },
    { left: '34%', width: '22%', angle: -6, delay: '1.2s', opacity: 1 },
    { left: '56%', width: '18%', angle: 8, delay: '0.6s', opacity: 0.85 },
    { left: '76%', width: '15%', angle: 19, delay: '1.8s', opacity: 0.65 },
  ];

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ '--ray-shift': '0deg' } as React.CSSProperties}
    >
      <div
        className="absolute -top-24 left-1/2 h-64 w-[70vw] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${color}, transparent 72%)` }}
      />
      {rays.map((ray, index) => (
        <div
          key={index}
          className="absolute -top-28 h-[135%] origin-top blur-2xl transition-transform duration-700 ease-out"
          style={{
            left: ray.left,
            width: ray.width,
            opacity: ray.opacity,
            transform: `rotate(calc(${ray.angle}deg + var(--ray-shift, 0deg)))`,
            background: `linear-gradient(180deg, ${color} 0%, rgba(198,161,91,0.05) 55%, transparent 100%)`,
          }}
        />
      ))}
    </div>
  );
}
