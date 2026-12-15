'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BedDouble, CalendarCheck, Crown, LayoutGrid, LogOut, MessageSquareText, Settings2 } from 'lucide-react';
import { signOut } from '@/app/admin/login/actions';
import { card, focusRing } from './ui';
import { cn } from '@/lib/utils';

const items = [
  { href: '/admin', icon: LayoutGrid, label: 'Overview' },
  { href: '/admin/leads', icon: MessageSquareText, label: 'Leads' },
  { href: '/admin/rooms', icon: BedDouble, label: 'Rooms & rates' },
  { href: '/admin/reservations', icon: CalendarCheck, label: 'Reservations' },
  { href: '/admin/modules', icon: Settings2, label: 'More modules' },
];

export function Sidebar() {
  const path = usePathname();
  const active = (href: string) => (href === '/admin' ? path === '/admin' : path.startsWith(href));

  const link = (it: (typeof items)[number], tip: boolean) => (
    <Link
      key={it.href}
      href={it.href}
      aria-label={it.label}
      aria-current={active(it.href) ? 'page' : undefined}
      className={cn(
        'group relative grid size-11 place-items-center rounded-full transition',
        focusRing,
        active(it.href) ? 'bg-[#c6a15b] text-[#080808]' : 'text-[#aaa398] hover:bg-white/10 hover:text-[#fffdf8]',
      )}
    >
      <it.icon className="size-[18px]" strokeWidth={1.6} />
      {tip && (
        <span className="pointer-events-none absolute left-full z-50 ml-3 rounded-lg border border-white/10 bg-[#14110e] px-3 py-1.5 text-xs whitespace-nowrap text-[#f4f0e8] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {it.label}
        </span>
      )}
    </Link>
  );

  const out = (
    <form action={signOut}>
      <button type="submit" aria-label="Sign out" className={cn('grid size-11 place-items-center rounded-full text-[#aaa398] transition hover:bg-white/10 hover:text-[#fffdf8]', focusRing)}>
        <LogOut className="size-[18px]" strokeWidth={1.6} />
      </button>
    </form>
  );

  return (
    <>
      <aside className={cn(card, 'sticky top-6 z-40 hidden h-[calc(100svh-3rem)] w-[72px] flex-none flex-col items-center justify-between rounded-[36px] py-5 md:flex')}>
        <div className="flex flex-col items-center gap-2">
          <span className="mb-4 grid size-11 place-items-center rounded-full border border-[#c6a15b]/60 text-[#c6a15b]">
            <Crown className="size-5" strokeWidth={1.5} aria-hidden />
          </span>
          <nav aria-label="Console" className="flex flex-col gap-2">{items.map((i) => link(i, true))}</nav>
        </div>
        {out}
      </aside>

      <nav aria-label="Console" className={cn(card, 'fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-full p-2 md:hidden')}>
        {items.map((i) => link(i, false))}
        {out}
      </nav>
    </>
  );
}
