import Link from 'next/link';
import { BlurText } from '@/components/effects/BlurText';
import { Magnet } from '@/components/effects/Magnet';
import { Button } from '@/components/ui/button';
import { serif } from './contact-data';
import { cn } from '@/lib/utils';

export function ContactCta() {
  return (
    <section className="border-t border-border px-[6vw] py-[clamp(72px,9vw,120px)] text-center ">
      <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-6xl')}>
        <BlurText text="Ready to stay?" />
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-7 text-muted-foreground">
        Skip the message and send your dates straight to our team.
      </p>
      <div className="mt-9 flex justify-center">
        <Magnet padding={40} strength={5}>
          <Button
            nativeButton={false}
            render={<Link href="/booking" />}
            className="h-12 rounded-none border border-primary bg-primary px-10 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
          >
            Reserve your stay
          </Button>
        </Magnet>
      </div>
    </section>
  );
}
