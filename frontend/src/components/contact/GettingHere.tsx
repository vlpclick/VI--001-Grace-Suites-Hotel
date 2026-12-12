import { WAYS_HERE, serif } from './contact-data';
import { cn } from '@/lib/utils';

export function GettingHere() {
  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>Getting here</h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          {WAYS_HERE.map((w) => (
            <li key={w.title} className="md:border-l md:border-border md:px-8 md:first:border-l-0 md:first:pl-0">
              <h3 className={cn(serif, 'text-2xl font-normal')}>{w.title}</h3>
              <p className="mt-2 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
