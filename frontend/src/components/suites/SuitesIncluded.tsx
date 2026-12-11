import { INCLUDED, serif } from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesIncluded() {
  return (
    <section className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.4fr] md:gap-20">
        <div>
          <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
            In every suite
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">
            Whichever you choose, these come with your stay.
          </p>
        </div>
        <ul className="grid gap-x-10 gap-y-0 sm:grid-cols-2">
          {INCLUDED.map((item) => (
            <li key={item} className="border-t border-border py-4 text-[15px] text-foreground">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
