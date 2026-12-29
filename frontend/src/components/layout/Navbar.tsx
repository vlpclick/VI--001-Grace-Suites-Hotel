'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Crown, Menu, X } from 'lucide-react';
import { Magnet } from '@/components/effects/Magnet';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';
import { DURATION, EASE_LUXURY, useReducedMotionFlag } from '@/lib/motion';

export function Navbar() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotionFlag();
  const { scrollY } = useScroll();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setIsScrolled(latest > 24);
    if (isMenuOpen || reducedMotion) {
      setHidden(false);
      return;
    }
    if (latest > 110 && latest > prev + 4) {
      setHidden(true);
    } else if (latest < prev - 4 || latest <= 60) {
      setHidden(false);
    }
  });

  useEffect(() => {
    if (!isMenuOpen) return;
    setHidden(false);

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
  const isHome = pathname === '/';

  return (
    <motion.header
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: reducedMotion ? 0 : DURATION.fast, ease: EASE_LUXURY }}
      className={`site-header top-0 text-[#fffdf8] transition-[background-color,box-shadow] duration-200 ${isHome ? 'fixed inset-x-0' : 'sticky'
        } ${isMenuOpen ? 'z-[110] !transform-none' : 'z-[80]'} ${isScrolled
          ? 'bg-[#080808] shadow-[0_1px_0_rgb(228_204_150/18%),0_8px_30px_rgb(8_8_8/24%)]'
          : 'bg-transparent'
        }`}
    >
      <nav
        aria-label="Main Navigation"
        className="mx-auto flex min-h-[88px] max-w-[1440px] items-center justify-between gap-[30px] px-[5vw] py-[14px] max-[900px]:gap-[18px] max-[900px]:px-7 max-[700px]:min-h-[82px] max-[700px]:flex-wrap max-[700px]:gap-3 max-[700px]:px-6 max-[700px]:pt-3.5 max-[700px]:pb-3 max-[430px]:grid max-[430px]:min-h-0 max-[430px]:grid-cols-[minmax(0,1fr)_auto] max-[430px]:gap-2 max-[430px]:px-6 max-[430px]:pt-2 max-[430px]:pb-2.5"
      >
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-3 no-underline ${useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'}`}
          aria-label={`${SITE_CONFIG.name} By MVR GRAND HOTEL home`}
          onClick={() => setIsMenuOpen(false)}
        >
          <Crown aria-hidden="true" className="h-7 w-7 text-[#C6A15B]" />
          <span className="grid gap-1">
            <span className="font-heading text-base uppercase tracking-[0.16em] sm:text-lg">Grace Suites</span>
            <span className={`text-[10px] uppercase tracking-[0.32em] ${useLightText ? 'text-[#E4CC96]' : 'text-[#94733B]'}`}>
              By MVR GRAND HOTEL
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
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 text-[10px] uppercase tracking-[0.2em] transition-colors max-lg:font-heading max-lg:text-4xl ${isActive
                    ? 'text-[#E4CC96]'
                    : useLightText
                      ? 'text-[#F4F0E8]/75 hover:text-[#E4CC96] max-lg:text-[#F4F0E8]'
                      : 'text-[#080808]/75 hover:text-[#94733B]'
                    }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                  {isActive && !isMenuOpen && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: reducedMotion ? 0 : DURATION.fast, ease: EASE_LUXURY }}
                      className="absolute right-0 -bottom-0.5 left-0 hidden h-px bg-[#C6A15B] lg:block"
                    />
                  )}
                </Link>
              </li>
            );
          })}
          <li>
            <Magnet padding={32} strength={6} disabled={isMenuOpen}>
              <Link
                href="/booking"
                className="inline-flex min-h-9 shrink-0 items-center justify-center border border-[#C6A15B] bg-[#C6A15B] px-3.5 text-[10px] font-medium uppercase tracking-[0.16em] whitespace-nowrap text-[#080808] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#E4CC96] max-[700px]:px-2.5 max-[700px]:text-[8px] sm:min-h-10 sm:px-5"
                onClick={() => setIsMenuOpen(false)}
              >
                Book now
              </Link>
            </Magnet>
          </li>
          <li>
            <Link
              href="/reservation"
              className="inline-flex min-h-9 shrink-0 items-center justify-center border border-[#E4CC96]/55 bg-transparent px-3 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap text-[#FFFDF8] no-underline transition-colors hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#080808] max-[700px]:px-2.5 max-[700px]:text-[8px] sm:min-h-10 sm:px-4"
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
            className={`relative z-[102] inline-flex h-9 w-9 items-center justify-center border border-[#E4CC96]/45 bg-transparent lg:hidden ${useLightText ? 'text-[#F4F0E8]' : 'text-[#080808]'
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
    </motion.header>
  );
}
