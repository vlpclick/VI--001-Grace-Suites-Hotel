import { ModulePage } from '@/components/admin/ModulePage';
import { GuestHistoryTable, type GuestRow } from '@/components/admin/GuestHistoryTable';
import { ratesStore } from '@/lib/admin/store';
import { moreStore } from '@/lib/admin/more-store';
import { store } from '@/lib/reservations/store';
import { nightsBetween } from '@/components/reservation/policy';
import type { Reservation } from '@/components/reservation/types';

export const metadata = { title: 'Guest history | Grace Suites console' };

export default async function GuestHistoryPage() {
  const [reservations, rates, guestMeta] = await Promise.all([store.list(), ratesStore.list(), moreStore.guestMeta()]);
  const guestsByEmail = new Map<string, GuestRow>();
  const ratesBySuite = new Map(rates.map((rate) => [rate.suite, rate.base]));

  reservations.filter((reservation) => reservation.status !== 'cancelled').forEach((reservation: Reservation) => {
    const email = reservation.guestEmail.toLocaleLowerCase();
    const existing = guestsByEmail.get(email);
    const nights = nightsBetween(reservation.checkIn, reservation.checkOut);
    const spent = (ratesBySuite.get(reservation.suite) ?? 0) * nights;
    if (existing) {
      existing.stays += 1;
      existing.spent += spent;
      existing.lastStay = existing.lastStay > reservation.checkOut ? existing.lastStay : reservation.checkOut;
    } else {
      const meta = guestMeta.get(email);
      guestsByEmail.set(email, {
        email,
        phone: reservation.guestPhone,
        name: reservation.guestName,
        stays: 1,
        spent,
        lastStay: reservation.checkOut,
        vip: meta?.vip ?? false,
        notes: meta?.notes ?? '',
      });
    }
  });
  const guests = [...guestsByEmail.values()].sort((a, b) => b.lastStay.localeCompare(a.lastStay));
  const returningCount = guests.filter((guest) => guest.stays > 1).length;
  const totalStays = guests.reduce((sum, guest) => sum + guest.stays, 0);
  const totalSpent = guests.reduce((sum, guest) => sum + guest.spent, 0);
  const averageSpend = totalStays ? Math.round(totalSpent / totalStays) : 0;
  const formattedSpent = `₹${totalSpent.toLocaleString('en-IN')}`;
  const formattedAverage = `₹${averageSpend.toLocaleString('en-IN')}`;
  const stats = [
    { label: 'Guests', value: guests.length, detail: 'With confirmed stays' },
    { label: 'Returning guests', value: returningCount, detail: `${guests.length ? Math.round((returningCount / guests.length) * 100) : 0}% of guests` },
    { label: 'Total stays', value: totalStays, detail: 'Confirmed reservations' },
    { label: 'Total spent', value: formattedSpent, detail: `Avg ${formattedAverage} per stay` },
  ];
  const meta = Object.fromEntries(guestMeta.entries());

  return (
    <ModulePage title="Guest history" subtitle="Understand guest loyalty, stay patterns and lifetime value.">
      <>
        <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#151515]/80 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <section key={stat.label} className={`px-5 py-4 ${index ? 'border-t border-white/10 sm:border-l sm:border-t-0' : ''}`}>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#aaa398]">{stat.label}</p>
              <p className="mt-1 font-heading text-3xl font-semibold text-[#f4f0e8]">{stat.value}</p>
              <p className="mt-1 text-[10px] text-[#8a8378]">{stat.detail}</p>
            </section>
          ))}
        </div>
        <GuestHistoryTable guests={guests} returningCount={returningCount} meta={meta} />
      </>
    </ModulePage>
  );
}
