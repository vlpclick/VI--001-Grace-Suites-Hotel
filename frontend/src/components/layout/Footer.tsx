import Link from 'next/link';
import { Crown } from 'lucide-react';
import { Magnet } from '@/components/effects/Magnet';
import { ShinyText } from '@/components/effects/ShinyText';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="relative z-20 isolate overflow-hidden bg-[#050505] px-6 pb-0 pt-14 text-[#F4F0E8] [transform:translateZ(0)] sm:px-12 lg:px-[8vw] lg:pt-[72px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C6A15B]/55 to-transparent"
      />
      <div className="mx-auto grid max-w-[1300px] grid-cols-2 gap-x-6 gap-y-10 border-b border-[#F4F0E8]/10 pb-10 sm:grid-cols-3 sm:gap-12 sm:pb-14">
        <div className="col-span-2 sm:col-span-1">
          <Link href="/" className="flex items-center gap-3 font-heading text-xl uppercase tracking-[0.11em] text-[#F4F0E8] no-underline">
            <Crown aria-hidden="true" className="h-6 w-6 text-[#C6A15B]" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <span className="ml-9 mt-3 block text-[10px] uppercase tracking-[0.3em] text-[#E4CC96]">
            <ShinyText text="By MVR GRAND HOTEL" />
          </span>
          <p className="ml-9 mt-2 font-heading text-base text-[#AAA398]">{SITE_CONFIG.tagline}</p>
        </div>
        <nav className="flex flex-col items-start gap-3" aria-label="Footer navigation">
          <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-[#E4CC96]">Explore</p>
          {NAV_LINKS.map((item) => (
            <Link key={item.href} className="text-[11px] text-[#F4F0E8]/65 no-underline hover:text-[#E4CC96]" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col items-start gap-3">
          <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-[#E4CC96]">Find your way</p>
          <p className="m-0 text-[11px] text-[#F4F0E8]/65">{SITE_CONFIG.location}</p>
          <div className="mt-2">
            <Magnet padding={28} strength={4}>
              <Link href="/booking" className="inline-flex items-center border-b border-[#C6A15B]/50 pb-1 text-[11px] uppercase tracking-[0.16em] text-[#E4CC96] no-underline transition-colors hover:text-[#F4F0E8]">
                Begin your stay <span className="ml-2">↗</span>
              </Link>
            </Magnet>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1300px] flex-col gap-2 pt-5 text-[10px] uppercase leading-relaxed tracking-[0.1em] text-[#F4F0E8]/40 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</span>
        <span>A MVR hospitality experience</span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto mt-6 max-w-[1300px] select-none overflow-hidden text-center"
      >
        <p className="m-0 -mb-[0.12em] whitespace-nowrap font-heading text-[clamp(48px,14.2vw,206px)] font-normal leading-[0.84] tracking-[-0.025em] text-[#F4F0E8]/[0.13]">
          Grace Su
          <span className="relative inline-block">
            ı
            <span className="absolute left-1/2 top-[0.12em] size-[0.14em] -translate-x-1/2 bg-[#C6A15B]" />
          </span>
          tes
        </p>
      </div>
    </footer>
  );
}
