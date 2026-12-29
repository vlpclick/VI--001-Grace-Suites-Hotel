import { BlurText } from '@/components/effects/BlurText';
import { LightRays } from '@/components/effects/LightRays';
import { ShinyText } from '@/components/effects/ShinyText';
import { serif } from './gallery-data';
import { cn } from '@/lib/utils';

export function GalleryHero() {
  return (
    <section className="relative overflow-hidden px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(32px,4vw,56px)]">
      <LightRays />
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
          <ShinyText text="A Sense of Place" />
        </p>
        <h1
          className={cn(
            serif,
            'mt-4 text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
          )}
        >
          <BlurText text="Gallery" />
        </h1>
        <p className="mt-6 max-w-[48ch] text-[15px] leading-7 text-muted-foreground">
          Explore the suites and spaces at Grace Suites. Browse the showcase stage or select any photo below to inspect it larger.
        </p>
      </div>
    </section>
  );
}
