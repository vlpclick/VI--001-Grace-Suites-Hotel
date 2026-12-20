'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crown, Menu, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => setIsScrolled(window.scrollY > 24);
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsMenuOpen(false);
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isMenuOpen]);

  const useLightText = true;

  return (
    <header className={`site-header${isMenuOpen ? ' menu-open' : ''}${isScrolled ? ' is-scrolled' : ''}`}>
      <nav aria-label="Main Navigation" className="site-nav">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-3 no-underline ${useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'}`}
          aria-label={`${SITE_CONFIG.name} by MVR home`}
          onClick={() => setIsMenuOpen(false)}
        >
          <Crown aria-hidden="true" className="h-7 w-7 text-[#C6A15B]" />
          <span className="grid gap-1">
            <span className="font-heading text-base uppercase tracking-[0.16em] sm:text-lg">Grace Suites</span>
            <span className={`text-[10px] uppercase tracking-[0.32em] ${useLightText ? 'text-[#E4CC96]' : 'text-[#94733B]'}`}>
              By MVR
            </span>
          </span>
        </Link>
        <ul
          id="site-navigation-links"
          className={
            isMenuOpen
              ? 'fixed inset-0 z-[101] flex h-[100dvh] flex-col items-center justify-center gap-8 overflow-y-auto bg-[#080808] px-6 pt-24 lg:static lg:h-auto lg:flex-row lg:justify-center lg:gap-9 lg:overflow-visible lg:bg-transparent lg:p-0'
              : 'hidden items-center gap-9 lg:flex'
          }
        >
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`text-[10px] uppercase tracking-[0.2em] transition-colors max-lg:font-heading max-lg:text-4xl ${
                  useLightText
                    ? 'text-[#F4F0E8]/75 hover:text-[#E4CC96] max-lg:text-[#F4F0E8]'
                    : 'text-[#080808]/75 hover:text-[#94733B]'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/booking"
              className={`${buttonVariants({ variant: 'default', size: 'sm' })} nav-booking-link min-h-9 rounded-none border border-[#C6A15B]/80 px-3 text-[10px] uppercase tracking-[0.16em] sm:min-h-10 sm:px-5 ${
                useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Book now
            </Link>
          </li>
          <li>
            <Link
              href="/reservation"
              className={`${buttonVariants({ variant: 'outline', size: 'sm' })} nav-booking-link min-h-9 rounded-none border border-[#E4CC96]/50 px-3 text-[10px] uppercase tracking-[0.12em] sm:min-h-10 sm:px-4 ${
                useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'
              }`}
              aria-label="Manage or cancel your reservation"
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="md:hidden">Manage</span>
              <span className="hidden md:inline">My reservation</span>
            </Link>
          </li>
        </ul>
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            className={`relative z-[102] inline-flex h-9 w-9 items-center justify-center border border-[#E4CC96]/45 bg-transparent lg:hidden ${
              useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'
            }`}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="site-navigation-links"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <Menu aria-hidden="true" className="h-4 w-4" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
