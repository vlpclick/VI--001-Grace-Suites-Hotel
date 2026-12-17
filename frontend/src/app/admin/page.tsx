import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { Kpi } from '@/components/admin/Kpi';
import { FunnelCard } from '@/components/admin/FunnelCard';
import { LeakCard } from '@/components/admin/LeakCard';
import { RetentionCard } from '@/components/admin/RetentionCard';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { card, ghostBtn, LEAD_CHIP, muted, serif } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/admin/guard';
import type { Rate } from '@/lib/admin/rates-store';
import type { Lead } from '@/lib/admin/store';
import { backendFetch } from '@/lib/backend-api';
import { formatDate, hotelToday } from '@/components/reservation/policy';
import type { Reservation } from '@/components/reservation/types';
import { cn } from '@/lib/utils';

export default async function OverviewPage() {
  const { accessToken } = await requireAdminPage();
  const { leads, reservations, rates } = await backendFetch<{
    leads: Lead[];
    reservations: Reservation[];
    rates: Rate[];
  }>('/admin/overview', { token: accessToken });
  const today = hotelToday();

  const units = rates.filter((r) => r.active).reduce((s, r) => s + r.units, 0) || 1;
  const occupied = reservations.filter((r) => r.status !== 'cancelled' && r.checkIn <= today && today < r.checkOut).length;
  const arrivals = reservations.filter((r) => r.status !== 'cancelled' && r.checkIn === today);
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const pending = reservations.filter((r) => r.status === 'requested').length;

  return (
    <ConsoleShell>
      <>
      <PageHeader title="Welcome to your dashboard" subtitle="Your hotel, at a glance.">
        <span className={cn(ghostBtn, 'pointer-events-none')}>
          <CalendarDays className="size-4" aria-hidden /> {formatDate(today)}
        </span>
      </PageHeader>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Occupied tonight" value={`${occupied} / ${units}`} note={`${Math.round((occupied / units) * 100)}% of rooms`} />
        <Kpi label="Arrivals today" value={String(arrivals.length)} note={arrivals[0] ? `Next: ${arrivals[0].guestName}` : 'No arrivals today'} />
        <Kpi label="New leads" value={String(newLeads)} note="Waiting for a reply" />
        <Kpi label="Requests to confirm" value={String(pending)} note="Reservations awaiting you" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <FunnelCard />
        <LeakCard />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={cn(card, 'p-7')}>
          <div className="flex items-baseline justify-between">
            <h2 className={cn(serif, 'text-2xl tracking-tight')}>Newest leads</h2>
            <Link href="/admin/leads" className="text-sm text-[#e4cc96] underline decoration-[#c6a15b]/40 underline-offset-[6px]">See all</Link>
          </div>
          <ul className="mt-5 divide-y divide-white/10">
            {leads.slice(0, 4).map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-[15px] text-[#fffdf8]">{l.name}</p>
                  <p className={cn('truncate text-sm', muted)}>{l.interest}</p>
                </div>
                <span className={cn('flex-none rounded-full border px-3 py-1 text-xs capitalize', LEAD_CHIP[l.status])}>{l.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(card, 'p-7')}>
          <div className="flex items-baseline justify-between">
            <h2 className={cn(serif, 'text-2xl tracking-tight')}>Arriving today</h2>
            <Link href="/admin/reservations" className="text-sm text-[#e4cc96] underline decoration-[#c6a15b]/40 underline-offset-[6px]">All reservations</Link>
          </div>
          {arrivals.length ? (
            <ul className="mt-5 divide-y divide-white/10">
              {arrivals.map((r) => (
                <li key={r.reference} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] text-[#fffdf8]">{r.guestName}</p>
                    <p className={cn('truncate text-sm', muted)}>{r.suite}, {r.guests} {r.guests === 1 ? 'guest' : 'guests'}</p>
                  </div>
                  <span className="font-mono text-xs text-[#e4cc96]">{r.reference}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={cn('mt-5 text-sm', muted)}>Nobody is due to arrive today.</p>
          )}
        </section>
      </div>

      <RetentionCard />
      </>
    </ConsoleShell>
  );
}
