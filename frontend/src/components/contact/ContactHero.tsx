import Link from 'next/link';
import { serif } from './contact-data';
import { cn } from '@/lib/utils';

export function ContactHero() {
  return (
    <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(56px,8vw,112px)] pb-[clamp(40px,5vw,72px)]">
      <h1
        className={cn(
          serif,
          'max-w-[12ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#fffdf8]',
        )}
      >
        Get in touch
      </h1>
      <p className="mt-6 max-w-[50ch] text-[15px] leading-7 text-muted-foreground">
        Write or call us about anything at all. If you are ready to stay, the{' '}
        <Link
          href="/booking"
          className="text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]"
        >
          reservation form
        </Link>{' '}
        is the quickest way.
      </p>
    </section>
  );
}
