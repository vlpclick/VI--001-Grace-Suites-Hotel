import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { serif } from './gallery-data';
import { cn } from '@/lib/utils';

export function GalleryCta() {
  return (
    <section className="border-t border-[#94733B]/20 bg-[#F4F0E8] px-[6vw] py-[clamp(72px,9vw,120px)] text-center text-[#080808]">
      <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-6xl')}>
        Like what you see?
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-7 text-[#57534B]">
        The photos are only part of it. Send us your dates and come and see the rest.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Button
          nativeButton={false}
          render={<Link href="/booking" />}
          className="h-12 rounded-none border border-primary bg-primary px-10 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
        >
          Reserve your stay
        </Button>
        <Link
          href="/suites"
          className="text-sm text-[#94733B] underline decoration-[#94733B]/40 underline-offset-[6px] transition-colors hover:text-[#080808]"
        >
          View the suites
        </Link>
      </div>
    </section>
  );
}
