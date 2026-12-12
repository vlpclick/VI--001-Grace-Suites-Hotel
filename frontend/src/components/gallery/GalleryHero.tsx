import { serif } from './gallery-data';
import { cn } from '@/lib/utils';

export function GalleryHero() {
  return (
    <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(32px,4vw,56px)]">
      <h1
        className={cn(
          serif,
          'text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
        )}
      >
        Gallery
      </h1>
      <p className="mt-6 max-w-[48ch] text-[15px] leading-7 text-muted-foreground">
        The rooms, the table and the quiet corners of Grace Suites. Select any photo to see it
        larger. 
      </p>
    </section>
  );
}
