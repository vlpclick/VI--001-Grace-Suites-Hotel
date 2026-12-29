'use client';

import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const PanoramaViewer = dynamic(
  () => import('./PanoramaViewer').then((mod) => mod.PanoramaViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid aspect-[16/10] w-full place-items-center border border-primary/40 bg-[#120e0b] text-xs uppercase tracking-[0.2em] text-[#E4CC96] sm:aspect-[16/9]">
        Preparing 360° room view…
      </div>
    ),
  },
);

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export function PanoramaSection({
  src,
  roomName,
  fallbackSrc,
}: {
  src: string;
  roomName: string;
  fallbackSrc?: string;
}) {
  return (
    <section aria-labelledby="look-around-title" className="mt-14 border-t border-white/10 pt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">Interactive 360° tour</p>
          <h2 id="look-around-title" className={cn(serif, 'mt-2 text-3xl font-normal tracking-tight md:text-4xl')}>
            Look around
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Drag anywhere inside the room or turn on phone tilt to explore {roomName}.
        </p>
      </div>
      <PanoramaViewer src={src} alt={`360-degree interior view of ${roomName}`} fallbackSrc={fallbackSrc} />
    </section>
  );
}
