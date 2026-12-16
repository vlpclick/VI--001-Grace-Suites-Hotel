import { serif, type Suite } from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesHero({ suites }: { suites: Suite[] }) {
  return (
    <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(48px,6vw,88px)]">
      <h1
        className={cn(
          serif,
          'max-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
        )}
      >
        Choose your suite
      </h1>
      <p className="mt-6 max-w-[48ch] text-[15px] leading-7 text-muted-foreground">
        Every suite at Grace Suites has the same standard of comfort. They differ in space, layout
        and view. 
      </p>

      <nav aria-label="Jump to a suite" className="mt-9 flex flex-wrap gap-x-8 gap-y-3">
        {suites.map((s) => (
          <a
            key={s.slug}
            href={`#${s.slug}`}
            className="text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
          >
            {s.name}
          </a>
        ))}
      </nav>
    </section>
  );
}
