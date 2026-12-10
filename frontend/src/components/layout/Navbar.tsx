import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';

export function Navbar() {
  return (
    <header className="border-b bg-background/80 backdrop-blur-sm">
      <nav aria-label="Main Navigation" className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {SITE_CONFIG.name}
        </Link>
        <ul className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/booking" className={buttonVariants({ variant: 'default', size: 'sm' })}>
          Book Now
        </Link>
      </nav>
    </header>
  );
}
