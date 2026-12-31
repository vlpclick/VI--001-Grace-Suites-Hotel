import Link from 'next/link';
import {
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  History,
  LayoutDashboard,
  MessageSquareText,
  Radio,
  ShieldCheck,
  Star,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { PageHeader } from '@/components/admin/PageHeader';
import { card, muted } from '@/components/admin/ui';
import { MODULES, type Module } from '@/lib/admin/constants';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Modules | Grace Suites console' };

const moduleLinks: Record<Module, { href: string; description: string; action: string; icon: LucideIcon }> = {
  Dashboard: {
    href: '/admin',
    description: 'A quick view of occupancy, arrivals and hotel performance.',
    action: 'Open dashboard',
    icon: LayoutDashboard,
  },
  'Leads & Enquiries': {
    href: '/admin/leads',
    description: 'Review guest enquiries and keep follow-ups moving.',
    action: 'View enquiries',
    icon: MessageSquareText,
  },
  Reservations: {
    href: '/admin/reservations',
    description: 'Manage reservation requests, arrivals and stays.',
    action: 'Manage reservations',
    icon: CalendarDays,
  },
  'Room & Inventory': {
    href: '/admin/rooms',
    description: 'Adjust suite rates, availability and booking limits.',
    action: 'Manage rooms',
    icon: BedDouble,
  },
  'Channel Manager': {
    href: '/admin/modules/channels',
    description: 'Review your booking channels and commission settings.',
    action: 'Open channels',
    icon: Radio,
  },
  'Guest History': {
    href: '/admin/modules/guests',
    description: 'See guest preferences, VIP status and stay notes.',
    action: 'View guest history',
    icon: History,
  },
  'Users & Staff': {
    href: '/admin/modules/staff',
    description: 'Check team membership, roles and account activity.',
    action: 'View staff',
    icon: UsersRound,
  },
  'Roles & Access': {
    href: '/admin/modules/roles',
    description: 'Review the permissions assigned to each team role.',
    action: 'Manage access',
    icon: ShieldCheck,
  },
  'Reviews & Feedback': {
    href: '/admin/modules/reviews',
    description: 'Read guest feedback and track response status.',
    action: 'Read reviews',
    icon: Star,
  },
};

export default function ModulesPage() {
  return (
    <ConsoleShell>
      <>
        <PageHeader title="Operations console" subtitle="Choose a workspace to manage a specific part of your hotel." />

        <section aria-labelledby="module-list-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-2 sm:px-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#c6a15b]">Your workspace</p>
              <h2 id="module-list-title" className="mt-1 text-xl text-[#fffdf8]">All modules</h2>
            </div>
            <p className={cn('text-sm', muted)}>{MODULES.length} dedicated workspaces</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {MODULES.map((module, index) => {
              const item = moduleLinks[module];
              const Icon = item.icon;

              return (
                <Link
                  key={module}
                  href={item.href}
                  className={cn(
                    card,
                    'group relative flex min-h-52 flex-col overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c6a15b]/40 hover:bg-[#191610]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6a15b]',
                  )}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-[#c6a15b]/[0.07] blur-2xl transition group-hover:bg-[#c6a15b]/[0.14]"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl border border-[#c6a15b]/25 bg-[#c6a15b]/[0.12] text-[#e8ce95] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#e8ce95] group-hover:text-[#14100b]">
                      <Icon className="size-5" strokeWidth={1.65} aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-white/35 transition-colors group-hover:text-[#e8ce95]/70">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="relative mt-5">
                    <h3 className="text-lg text-[#fffdf8]">{module}</h3>
                    <p className={cn('mt-2 min-h-10 text-sm leading-5', muted)}>{item.description}</p>
                  </div>
                  <span className="relative mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-[#e4cc96]">
                    {item.action}
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </>
    </ConsoleShell>
  );
}
