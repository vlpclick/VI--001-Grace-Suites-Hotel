import { CalendarCheck, Crown, Filter, LayoutGrid, LogOut, Settings, Users } from 'lucide-react';
import { signOut } from '@/app/admin/login/actions';
import { glass } from './glass';
import { cn } from '@/lib/utils';

const items = [
  { icon: LayoutGrid, label: 'Overview' },
  { icon: Filter, label: 'Funnel', active: true },
  { icon: CalendarCheck, label: 'Reservations' },
  { icon: Users, label: 'Guests' },
  { icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  return (
    <aside className={cn(glass, 'sticky top-6 hidden h-[calc(100svh-3rem)] w-[72px] flex-none flex-col items-center justify-between rounded-[36px] py-5 md:flex')}>
      <div className="flex flex-col items-center gap-3">
        <span className="mb-4 grid size-11 place-items-center rounded-full border border-[#c6a15b]/35 bg-[#c6a15b]/10 text-[#e4cc96]">
          <Crown className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        <nav aria-label="Console" className="flex flex-col gap-2">
          {items.map(({ icon: Icon, label, active }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'grid size-11 place-items-center rounded-full transition-all duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none',
                active ? 'bg-[#c6a15b] text-[#080808]' : 'text-[#aaa398] hover:bg-white/5 hover:text-[#e4cc96]',
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.6} />
            </a>
          ))}
        </nav>
      </div>
      <form action={signOut}>
        <button type="submit" aria-label="Sign out" className="grid size-11 place-items-center rounded-full text-[#aaa398] transition-all duration-200 hover:scale-105 hover:bg-white/5 hover:text-[#e4cc96] focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none">
          <LogOut className="size-[18px]" strokeWidth={1.6} />
        </button>
      </form>
    </aside>
  );
}
