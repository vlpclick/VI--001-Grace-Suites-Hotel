import Link from 'next/link';
import { ArrowRight, CalendarDays, MoreVertical, Star } from 'lucide-react';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { DashboardTopbar } from '@/components/admin/DashboardTopbar';
import { FunnelAndLeak } from '@/components/admin/FunnelAndLeak';
import { Kpi } from '@/components/admin/Kpi';
import { serif } from '@/components/admin/ui';
import { formatDate, hotelToday } from '@/components/reservation/policy';
import type { Reservation } from '@/components/reservation/types';
import type { Rate } from '@/lib/admin/rates-store';
import type { Lead } from '@/lib/admin/store';
import { requireAdminPage } from '@/lib/admin/guard';
import { backendFetch } from '@/lib/backend-api';
import { cn } from '@/lib/utils';

const STATUS_BADGE: Record<string, string> = {
  new: 'border-[#3fa876]/35 bg-[#153626] text-[#6ce0a6]',
  contacted: 'border-[#c6a15b]/40 bg-[#2d2415] text-[#e8ce95]',
  quoted: 'border-sky-400/35 bg-sky-950/60 text-sky-200',
  won: 'border-emerald-400/35 bg-emerald-950/60 text-emerald-200',
  lost: 'border-white/15 bg-white/5 text-[#9c9487]',
};

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'G';

function formatRelativeDay(isoDate: string, today: string): string {
  const dateKey = isoDate.slice(0, 10);
  if (dateKey === today) {
    const time = new Date(isoDate);
    if (!Number.isNaN(time.getTime())) {
      const diffMin = Math.max(0, Math.round((Date.now() - time.getTime()) / 60_000));
      if (diffMin < 1) return 'Just now';
      if (diffMin < 60) return `${diffMin} min ago`;
      const diffHr = Math.round(diffMin / 60);
      if (diffHr < 24) return `${diffHr} hr ago`;
    }
    return 'Today';
  }
  const diffMs =
    new Date(`${today}T00:00:00Z`).getTime() - new Date(`${dateKey}T00:00:00Z`).getTime();
  const diffDays = Math.round(diffMs / 86_400_000);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 30) return `${diffDays} days ago`;
  return formatDate(dateKey);
}

function daysUntil(targetDate: string, today: string): number {
  const diffMs =
    new Date(`${targetDate}T00:00:00Z`).getTime() - new Date(`${today}T00:00:00Z`).getTime();
  return Math.max(0, Math.round(diffMs / 86_400_000));
}

function formatHeaderDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return formatDate(isoDate);
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export default async function OverviewPage() {
  const { accessToken } = await requireAdminPage();
  const { leads, reservations, rates } = await backendFetch<{
    leads: Lead[];
    reservations: Reservation[];
    rates: Rate[];
  }>('/admin/overview', { token: accessToken });
  const today = hotelToday();

  const units = rates.filter((r) => r.active).reduce((s, r) => s + r.units, 0) || 1;
  const occupied = reservations.filter(
    (r) => r.status !== 'cancelled' && r.checkIn <= today && today < r.checkOut,
  ).length;
  const occPct = Math.round((occupied / units) * 100);
  const arrivals = reservations.filter((r) => r.status !== 'cancelled' && r.checkIn === today);
  const nextArrival = reservations
    .filter((r) => r.status !== 'cancelled' && r.checkIn > today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0];
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const pending = reservations.filter((r) => r.status === 'requested').length;

  return (
    <ConsoleShell>
      <>
        <DashboardTopbar
          dateLabel={formatHeaderDate(today)}
          occupied={occupied}
          units={units}
          arrivalsCount={arrivals.length}
          newLeads={newLeads}
          pending={pending}
        />

        {/* 4 Metric Glass Cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Today">
          <Kpi
            label="Occupied Tonight"
            icon="bed"
            variant="room"
            href="/admin/rooms"
            value={`${occupied} / ${units}`}
            note={`${occPct}% of rooms`}
            progress={occPct}
            trendUp
          />
          <Kpi
            label="Arrivals Today"
            icon="calendar"
            variant="arrivals"
            href="/admin/reservations"
            value={String(arrivals.length)}
            note={arrivals[0] ? `Next: ${arrivals[0].guestName}` : 'No arrivals today'}
          />
          <Kpi
            label="New Leads"
            icon="chat"
            variant="leads"
            href="/admin/leads"
            value={String(newLeads)}
            note={newLeads ? 'Waiting for a reply' : 'All caught up'}
          />
          <Kpi
            label="Requests to Confirm"
            icon="calendarCheck"
            variant="confirm"
            href="/admin/reservations"
            value={String(pending)}
            note="Reservations awaiting you"
          />
        </section>

        {/* Booking Funnel + Biggest Leak */}
        <FunnelAndLeak />

        {/* Bottom row: Newest leads + Arriving today */}
        <div className="grid gap-5 lg:grid-cols-2">
          <section
            aria-labelledby="leads-title"
            className="rounded-[22px] border border-white/[0.09] bg-[linear-gradient(155deg,rgb(30_26_21/90%),rgb(18_15_12/94%))] p-5 shadow-[0_14px_40px_rgb(0_0_0/34%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Star className="size-5 fill-[#e8ce95]/20 text-[#e8ce95]" strokeWidth={1.7} aria-hidden />
                <h2 id="leads-title" className={cn(serif, 'text-xl font-normal tracking-tight text-[#fffdf8]')}>
                  Newest leads
                </h2>
              </div>
              <Link
                href="/admin/leads"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#c6a15b]/35 bg-white/[0.03] px-3 py-1 text-xs font-medium text-[#e8ce95] transition hover:border-[#e8ce95] hover:bg-[#c6a15b] hover:text-[#14100b]"
              >
                See all
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>

            {leads.length ? (
              <ul className="mt-4 space-y-2">
                {leads.slice(0, 3).map((l) => (
                  <li key={l.id}>
                    <Link
                      href="/admin/leads"
                      className="group flex items-center gap-3.5 rounded-xl border border-transparent bg-white/[0.03] px-3.5 py-3 transition duration-200 hover:border-[#c6a15b]/25 hover:bg-white/[0.06]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.07] text-xs font-semibold text-[#e8ce95] transition group-hover:border-[#c6a15b]/45 group-hover:bg-[#c6a15b]/15">
                        {initials(l.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[#fffdf8]">
                          {l.name}
                        </span>
                        <span className="block truncate text-xs text-[#9c9487]">
                          {l.email || l.interest} · {formatRelativeDay(l.createdAt, today)}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'flex-none rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize',
                          STATUS_BADGE[l.status] ?? STATUS_BADGE.new,
                        )}
                      >
                        {l.status}
                      </span>
                      <MoreVertical className="size-4 shrink-0 text-[#8f877a] transition group-hover:text-[#e8ce95]" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-[#a39a8c]">No enquiries yet.</p>
            )}
          </section>

          <section
            aria-labelledby="arrivals-title"
            className="group relative flex flex-col overflow-hidden rounded-[22px] border border-white/[0.09] bg-[linear-gradient(155deg,rgb(30_26_21/90%),rgb(18_15_12/94%))] p-5 shadow-[0_14px_40px_rgb(0_0_0/34%),inset_0_1px_0_rgb(255_245_220/6%)] backdrop-blur-xl sm:p-6"
          >
            {/* Subtle glowing calendar watermark for empty state */}
            {!arrivals.length && (
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-4 right-5 flex items-center justify-center opacity-45 transition-transform duration-500 group-hover:scale-105"
              >
                <div className="absolute size-28 rounded-full bg-[#e4cc96]/15 blur-2xl" />
                <CalendarDays className="relative size-28 text-[#d8c395]/30" strokeWidth={1.1} />
              </div>
            )}

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="size-5 text-[#e8ce95]" strokeWidth={1.7} aria-hidden />
                <h2 id="arrivals-title" className={cn(serif, 'text-xl font-normal tracking-tight text-[#fffdf8]')}>
                  Arriving today
                </h2>
              </div>
              <Link
                href="/admin/reservations"
                className="group/link inline-flex items-center gap-1.5 text-xs font-medium text-[#e8ce95] transition hover:text-[#fffdf8]"
              >
                All reservations
                <ArrowRight className="size-3 transition-transform group-hover/link:translate-x-0.5" aria-hidden />
              </Link>
            </div>

            {arrivals.length ? (
              <ul className="relative z-10 mt-4 space-y-2">
                {arrivals.map((r) => (
                  <li key={r.reference}>
                    <Link
                      href="/admin/reservations"
                      className="flex items-center gap-3.5 rounded-xl bg-white/[0.03] px-3.5 py-3 transition hover:bg-white/[0.06]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#c6a15b]/30 bg-[#c6a15b]/12 text-xs font-semibold text-[#f0d58f]">
                        {initials(r.guestName)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[#fffdf8]">
                          {r.guestName}
                        </span>
                        <span className="block truncate text-xs text-[#9c9487]">
                          {r.suite}, {r.guests} {r.guests === 1 ? 'guest' : 'guests'}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-[#e8ce95]">{r.reference}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="relative z-10 flex flex-1 flex-col justify-center py-5 pr-28">
                <p className="text-sm text-[#d1c9bc]">Nobody is due to arrive today.</p>
                {nextArrival && (
                  <p className="mt-1.5 text-xs text-[#9c9487]">
                    Next arrival: {nextArrival.guestName}, {nextArrival.suite}, in{' '}
                    {daysUntil(nextArrival.checkIn, today)}{' '}
                    {daysUntil(nextArrival.checkIn, today) === 1 ? 'day' : 'days'}.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </>
    </ConsoleShell>
  );
}
