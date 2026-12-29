import Link from 'next/link';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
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

      <section className={cn(card, 'p-7')}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className={cn(serif, 'text-2xl tracking-tight')}>Live storefront showcase</h2>
            <p className={cn('mt-1 text-sm', muted)}>Quick preview of your public guest experience.</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-[#e4cc96] underline decoration-[#c6a15b]/40 underline-offset-[6px]">
            Open live site <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {[
            {
              title: 'Home Hero & Suites Story',
              subtitle: 'Slow crossfade backdrop · Gold dust · Interactive Kanpur beacon',
              image: '/images/showcase/home-preview.jpg',
              href: '/',
            },
            {
              title: 'About & Brand Story',
              subtitle: '3D staircase showcase · Scroll-lit manifesto · Owner note',
              image: '/images/showcase/about-preview.jpg',
              href: '/about',
            },
          ].map((preview) => (
            <Link
              key={preview.href}
              href={preview.href}
              className="group overflow-hidden rounded-xl border border-white/10 bg-[#0c0a08] transition-colors hover:border-[#c6a15b]/45"
            >
              <div className="overflow-hidden border-b border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.image}
                  alt={preview.title}
                  className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-[#fffdf8]">{preview.title}</p>
                  <p className={cn('truncate text-xs', muted)}>{preview.subtitle}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-[#e4cc96] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </div>
            </Link>
          ))}
        </div>
      </section>
      </>
    </ConsoleShell>
  );
}
