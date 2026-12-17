import Link from 'next/link';
import { ArrowUpRight, Building2, Globe2, Radio, Smartphone } from 'lucide-react';
import { ModulePage } from '@/components/admin/ModulePage';
import { moduleButton, moduleCard, moduleMuted } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/admin/guard';
import { moreStore } from '@/lib/admin/more-store';
import { ratesStore } from '@/lib/admin/rates-store';
import { store } from '@/lib/reservations/store';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Channel manager | Grace Suites console' };

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export default async function ChannelsPage() {
  const { accessToken } = await requireAdminPage();
  const [channels, rates, reservations] = await Promise.all([
    moreStore.channels(),
    ratesStore.list(accessToken),
    store.list(accessToken),
  ]);
  const pending = channels.filter((channel) => channel.status === 'pending').length;
  const connected = channels.length - pending - channels.filter((channel) => channel.status === 'not-connected').length;
  const today = new Date().toISOString().slice(0, 10);
  const activeReservations = reservations.filter((reservation) =>
    reservation.status === 'confirmed' && reservation.checkIn <= today && today < reservation.checkOut,
  );
  const icons = [Globe2, Building2, Radio, Globe2, Smartphone];

  return (
    <ModulePage title="Channel manager" subtitle="Review distribution channels and room availability in one place.">
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {channels.map((channel, index) => {
            const Icon = icons[index % icons.length];
            const live = channel.status === 'connected';
            return (
              <article key={channel.id} className={cn(moduleCard, 'p-5')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl border border-[#c6a15b]/20 bg-[#c6a15b]/[0.08] text-[#e4cc96]"><Icon className="size-5" aria-hidden /></span>
                    <div>
                      <h2 className="font-heading text-xl text-[#f4f0e8]">{channel.name}</h2>
                      <p className="mt-1 font-mono text-[10px] text-[#8a8378]">{channel.id.toUpperCase()}</p>
                    </div>
                  </div>
                  <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide', live ? 'bg-emerald-400/10 text-emerald-300' : channel.status === 'pending' ? 'bg-amber-400/10 text-amber-300' : 'bg-white/10 text-[#aaa398]')}>
                    <span className={cn('size-1.5 rounded-full', live ? 'bg-emerald-500' : channel.status === 'pending' ? 'bg-amber-500' : 'bg-stone-400')} />
                    {live ? 'Live' : channel.status === 'pending' ? 'Pending' : 'Not connected'}
                  </span>
                </div>
                <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
                  <div className="flex justify-between gap-3"><span className={moduleMuted}>Sync</span><span className="text-right font-medium text-[#e2ddd3]">{live ? 'Two-way sync' : 'Not configured'}</span></div>
                  <div className="flex justify-between gap-3"><span className={moduleMuted}>Commission</span><span className="font-semibold text-[#e2ddd3]">{channel.commissionPct}%</span></div>
                  <div className="flex justify-between gap-3"><span className={moduleMuted}>Rate adjustment</span><span className="font-semibold text-[#e2ddd3]">{channel.adjustPct}%</span></div>
                </div>
                <Link href="/admin/rooms" className={cn(moduleButton, 'mt-5 w-full text-[10px] uppercase tracking-wide')}>
                  Manage room rates <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>

        <section className={cn(moduleCard, 'overflow-hidden p-4 sm:p-6')}>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-heading text-2xl text-[#f4f0e8]">Live inventory allocation</h2>
              <p className={cn('mt-1 text-sm', moduleMuted)}>Current room availability based on confirmed reservations.</p>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-[#aaa398]"><Radio className="size-4 text-[#c6a15b]" aria-hidden /> {connected} connected · {pending} pending</span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-[#aaa398]">
                <tr>
                  {['Room category', 'Physical rooms', 'Active bookings', 'Available today', 'Direct website sale', 'Distribution status'].map((heading) => <th key={heading} scope="col" className="px-3 py-3 font-semibold">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {rates.map((rate) => {
                  const occupied = activeReservations.filter((reservation) => reservation.suite === rate.suite).length;
                  const available = Math.max(0, rate.units - occupied);
                  const soldOut = available === 0 || !rate.active;
                  return (
                    <tr key={rate.suite} className="border-t border-white/10">
                      <td className="px-3 py-4 font-heading text-lg text-[#f4f0e8]">{rate.suite}</td>
                      <td className="px-3 py-4 text-[#aaa398]">{rate.units}</td>
                      <td className="px-3 py-4 text-[#aaa398]">{occupied}</td>
                      <td className="px-3 py-4">
                        <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', soldOut ? 'bg-rose-400/10 text-rose-300' : 'bg-emerald-400/10 text-emerald-300')}>
                          {available} available
                        </span>
                      </td>
                      <td className="px-3 py-4 text-[#aaa398]">{rate.active ? `Single ${money(rate.singleRate)} · Double ${money(rate.doubleRate)}` : 'Off sale'}</td>
                      <td className={cn('px-3 py-4 text-xs font-medium', connected ? 'text-emerald-300' : 'text-[#8a8378]')}>{connected ? 'Channels synced' : 'No channel connected'}</td>
                    </tr>
                  );
                })}
                {!rates.length && <tr><td colSpan={6} className={cn('px-3 py-8 text-center', moduleMuted)}>No room inventory is configured.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </>
    </ModulePage>
  );
}
