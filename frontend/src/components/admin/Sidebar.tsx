'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  ChevronDown,
  Globe,
  Layers,
  LayoutGrid,
  LogOut,
  MessageSquareText,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { signOut } from '@/app/admin/login/actions';
import { cn } from '@/lib/utils';
import { focusRing, serif } from './ui';

const NAV_ITEMS = [
  { href: '/admin', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/admin/leads', icon: MessageSquareText, label: 'Leads & Enquiries' },
  { href: '/admin/reservations', icon: CalendarCheck, label: 'Reservations' },
  { href: '/admin/rooms', icon: BedDouble, label: 'Room & Inventory' },
  { href: '/admin/modules/channels', icon: Globe, label: 'Channel Manager' },
  { href: '/admin/modules/staff', icon: Users, label: 'Users & Staff' },
  { href: '/admin/modules/reviews', icon: Star, label: 'Reviews & Feedback' },
  { href: '/admin/modules', icon: Layers, label: 'More Modules' },
] as const;

const MOBILE_ITEMS = NAV_ITEMS.slice(0, 4);

function GraceLotusMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 26" fill="none" aria-hidden className={className}>
      <path
        d="M20 2C17.2 7.5 16.5 13 20 21C23.5 13 22.8 7.5 20 2Z"
        fill="currentColor"
      />
      <path
        d="M20 21C14 17.8 10 13 8.8 7.2C14 9 17.8 13.8 20 21Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M20 21C26 17.8 30 13 31.2 7.2C26 9 22.2 13.8 20 21Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M20 22C12 22.2 6.5 20 2.5 15.5C8 15.2 14.5 17.2 20 22Z"
        fill="currentColor"
        fillOpacity="0.62"
      />
      <path
        d="M20 22C28 22.2 33.5 20 37.5 15.5C32 15.2 25.5 17.2 20 22Z"
        fill="currentColor"
        fillOpacity="0.62"
      />
    </svg>
  );
}

export function Sidebar() {
  const path = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => {
    if (href === '/admin') return path === '/admin';
    if (href === '/admin/modules') return path === '/admin/modules' || path.startsWith('/admin/modules/guests') || path.startsWith('/admin/modules/roles');
    return path.startsWith(href);
  };

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, []);

  return (
    <>
      {/* Desktop luxury sidebar */}
      <aside className="sticky top-0 z-40 hidden h-svh w-[244px] flex-none flex-col border-r border-white/[0.07] bg-[#100e0c]/92 px-4 py-6 backdrop-blur-xl lg:flex">
        {/* Brand crest */}
        <Link
          href="/admin"
          className={cn(
            'group mb-7 flex flex-col items-center rounded-xl py-2 text-center transition',
            focusRing,
          )}
        >
          <GraceLotusMark className="h-7 w-10 text-[#e4c47d] transition-transform duration-300 group-hover:scale-105" />
          <span
            className={cn(
              serif,
              'mt-2 text-base tracking-[0.22em] text-[#f4f0e8] uppercase',
            )}
          >
            Grace Suites
          </span>
        </Link>

        {/* Primary nav */}
        <nav aria-label="Console" className="flex flex-1 flex-col gap-1 overflow-y-auto pr-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-200',
                  focusRing,
                  active ? 'text-[#14100b]' : 'text-[#b5aea2] hover:text-[#fffdf8]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="admin-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#ebd096] via-[#dec07e] to-[#cfa961] shadow-[0_8px_24px_rgb(198_161_91/28%)]"
                  />
                )}
                {!active && (
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-xl bg-white/0 transition-colors duration-200 group-hover:bg-white/[0.05]"
                  />
                )}
                <Icon
                  className={cn(
                    'relative z-10 size-[17px] shrink-0 transition-transform duration-200 group-hover:scale-105',
                    active ? 'text-[#14100b]' : 'text-[#a39a8c] group-hover:text-[#e4cc96]',
                  )}
                  strokeWidth={1.75}
                />
                <span className="relative z-10 truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mini hotel showcase card */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#171411]">
          <Link href="/" className="group relative block p-3.5">
            <div className="relative h-20 overflow-hidden rounded-xl border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gallery/room9.jpg"
                alt="Grace Suites lobby lounge"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-[#110f0c]/85 via-transparent to-transparent"
              />
            </div>
            <p className={cn(serif, 'mt-3 text-[15px] leading-snug text-[#f4f0e8]')}>
              Luxury Stay,
              <br />
              Exceptional Service
            </p>
            <span className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c6a15b]/40 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-[#e8ce95] transition-colors duration-200 group-hover:border-[#e4cc96] group-hover:bg-[#c6a15b] group-hover:text-[#14100b]">
              View Hotel
              <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </div>

        {/* Admin profile footer */}
        <div ref={profileRef} className="relative mt-4 border-t border-white/[0.08] pt-3.5">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            aria-expanded={profileOpen}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/[0.05]',
              focusRing,
            )}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e8ce95] to-[#b58d42] text-sm font-semibold text-[#14100b] shadow-inner">
              A
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-[#fffdf8]">Admin</span>
              <span className="block truncate text-[11px] text-[#a39a8c]">Super Admin</span>
            </span>
            <ChevronDown
              className={cn(
                'size-4 text-[#a39a8c] transition-transform duration-200',
                profileOpen && 'rotate-180',
              )}
              aria-hidden
            />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-[#c6a15b]/25 bg-[#171411]/95 p-1.5 shadow-[0_16px_40px_rgb(0_0_0/55%)] backdrop-blur-xl"
              >
                <Link
                  href="/admin/modules/roles"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#f4f0e8] transition hover:bg-white/[0.06]"
                >
                  <ShieldCheck className="size-3.5 text-[#e4cc96]" aria-hidden />
                  Roles & Access
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#ffb4a2] transition hover:bg-[#3d1c15]/70"
                  >
                    <LogOut className="size-3.5" aria-hidden />
                    Sign out
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Mobile & tablet floating bottom dock */}
      <nav
        aria-label="Console"
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full border border-white/12 bg-[#14110e]/92 p-1.5 shadow-[0_16px_45px_rgb(0_0_0/55%)] backdrop-blur-xl lg:hidden"
      >
        {MOBILE_ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'grid size-11 place-items-center rounded-full transition',
                focusRing,
                active
                  ? 'bg-gradient-to-br from-[#ebd096] to-[#cfa961] text-[#14100b]'
                  : 'text-[#aaa398] hover:bg-white/10 hover:text-[#fffdf8]',
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.7} />
            </Link>
          );
        })}
        <Link
          href="/admin/modules"
          aria-label="More Modules"
          aria-current={isActive('/admin/modules') ? 'page' : undefined}
          className={cn(
            'grid size-11 place-items-center rounded-full transition',
            focusRing,
            isActive('/admin/modules')
              ? 'bg-gradient-to-br from-[#ebd096] to-[#cfa961] text-[#14100b]'
              : 'text-[#aaa398] hover:bg-white/10 hover:text-[#fffdf8]',
          )}
        >
          <Layers className="size-[18px]" strokeWidth={1.7} />
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Sign out"
            className={cn(
              'grid size-11 place-items-center rounded-full text-[#aaa398] transition hover:bg-white/10 hover:text-[#fffdf8]',
              focusRing,
            )}
          >
            <LogOut className="size-[18px]" strokeWidth={1.7} />
          </button>
        </form>
      </nav>
    </>
  );
}
