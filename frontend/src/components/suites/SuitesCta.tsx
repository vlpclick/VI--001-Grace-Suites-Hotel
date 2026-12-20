import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { serif } from './suites-data';
import { cn } from '@/lib/utils';

export function SuitesCta() {
  return (
    <section className="border-t border-[#94733B]/20 bg-[#F4F0E8] px-[6vw] py-[clamp(72px,9vw,120px)] text-center text-[#080808]">
      <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-6xl')}>
        Not sure which one?
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-7 text-[#57534B]">
        Send us your dates and how many are travelling, and we will suggest the right suite.
      </p>
      <Button
        nativeButton={false}
        render={<Link href="/booking" />}
        className="mt-9 h-12 rounded-none border border-primary bg-primary px-10 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
      >
        Reserve your stay
      </Button>
    </section>
  );
}
