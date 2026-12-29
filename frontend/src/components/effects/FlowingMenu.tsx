'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useReducedMotionFlag } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface FlowingMenuItem {
  index: string;
  title: string;
  description: string;
  image: string;
}

interface FlowingMenuProps {
  items: readonly FlowingMenuItem[];
  serifClassName?: string;
}

function getClosestEdge(
  mouseY: number,
  rect: DOMRect,
): 'top' | 'bottom' {
  const topDist = Math.abs(mouseY - rect.top);
  const bottomDist = Math.abs(mouseY - rect.bottom);
  return topDist < bottomDist ? 'top' : 'bottom';
}

function FlowingRow({
  item,
  serifClassName,
}: {
  item: FlowingMenuItem;
  serifClassName?: string;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionFlag();

  const animateEdge = (clientY: number, entering: boolean) => {
    const row = rowRef.current;
    const marquee = marqueeRef.current;
    const inner = innerRef.current;
    if (!row || !marquee || !inner || reducedMotion) return;

    const edge = getClosestEdge(clientY, row.getBoundingClientRect());
    const fromY = edge === 'top' ? -101 : 101;
    const fromInnerY = edge === 'top' ? 101 : -101;

    gsap.killTweensOf([marquee, inner]);
    if (entering) {
      gsap.fromTo(
        marquee,
        { yPercent: fromY },
        { yPercent: 0, duration: 0.45, ease: 'expo.out' },
      );
      gsap.fromTo(
        inner,
        { yPercent: fromInnerY },
        { yPercent: 0, duration: 0.45, ease: 'expo.out' },
      );
    } else {
      gsap.to(marquee, { yPercent: fromY, duration: 0.42, ease: 'expo.out' });
      gsap.to(inner, { yPercent: fromInnerY, duration: 0.42, ease: 'expo.out' });
    }
  };

  return (
    <li
      ref={rowRef}
      onMouseEnter={(e) => animateEdge(e.clientY, true)}
      onMouseLeave={(e) => animateEdge(e.clientY, false)}
      className="principle-row relative overflow-hidden border-t border-white/10 last:border-b"
    >
      <div className="relative z-10 grid gap-4 px-4 py-8 md:grid-cols-[auto_1fr_1.2fr] md:items-baseline md:gap-12 md:px-8 md:py-10">
        <span className="font-mono text-xs tracking-[0.2em] text-[#C6A15B]">{item.index}</span>
        <h3 className={cn(serifClassName, 'text-2xl font-normal text-[#FFFDF8] md:text-3xl')}>
          {item.title}
        </h3>
        <p className="max-w-[46ch] text-[15px] leading-7 text-muted-foreground">
          {item.description}
        </p>
      </div>

      <div
        ref={marqueeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-[#C6A15B] text-[#080808]"
        style={{ transform: 'translateY(101%)' }}
      >
        <div ref={innerRef} className="flex h-full items-center">
          <div className="flex w-max animate-[grace-marquee_18s_linear_infinite] items-center gap-8 whitespace-nowrap px-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-6">
                <span className={cn(serifClassName, 'text-2xl uppercase tracking-wide md:text-3xl')}>
                  {item.title}
                </span>
                <span
                  className="h-12 w-24 shrink-0 rounded-full border border-[#080808]/25 bg-cover bg-center shadow-sm"
                  style={{ backgroundImage: `url("${item.image}")` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </li>
  );
}

/** React Bits GSAP edge-aware FlowingMenu row list. */
export function FlowingMenu({ items, serifClassName }: FlowingMenuProps) {
  return (
    <ul className="mt-12">
      {items.map((item) => (
        <FlowingRow key={item.title} item={item} serifClassName={serifClassName} />
      ))}
    </ul>
  );
}
