import { PRINCIPLES, serif } from './about-data';
import { cn } from '@/lib/utils';

export function AboutPrinciples() {
  return (
    <section className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-5xl">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
          What we care about
        </h2>
        <ul className="mt-12 border-b border-border">
          {PRINCIPLES.map((p) => (
            <li
              key={p.title}
              className="grid gap-3 border-t border-border py-8 md:grid-cols-[1fr_1.2fr] md:gap-16 md:py-10"
            >
              <h3 className={cn(serif, 'text-2xl font-normal md:text-3xl')}>{p.title}</h3>
              <p className="max-w-[46ch] text-[15px] leading-7 text-muted-foreground">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
