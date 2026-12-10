import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/constants';

export function HeroSection() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{SITE_CONFIG.name}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{SITE_CONFIG.tagline}</p>
      <div className="mt-6 flex gap-3">
        <Link href="/rooms" className={buttonVariants({ variant: 'default', size: 'lg' })}>
          Explore Suites
        </Link>
        <Link href="/booking" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Book Now
        </Link>
      </div>
    </section>
  );
}
