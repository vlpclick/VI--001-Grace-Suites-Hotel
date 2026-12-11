import { NOTE, serif } from './about-data';
import { cn } from '@/lib/utils';

export function AboutNote() {
  return (
    <section className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.6fr] md:gap-20">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
          A note to our guests
        </h2>
        <div>
          {NOTE.paragraphs.map((p) => (
            <p key={p} className={cn(serif, 'mb-6 max-w-[40ch] text-xl leading-9 text-foreground/90')}>
              {p}
            </p>
          ))}
          <p className="mt-8 text-sm text-primary">{NOTE.signature}</p>
        </div>
      </div>
    </section>
  );
}
