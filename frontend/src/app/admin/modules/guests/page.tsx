import { Kpi } from '@/components/admin/Kpi';
import { ModulePage } from '@/components/admin/ModulePage';
import { GuestHistoryTable, type GuestRow } from '@/components/admin/GuestHistoryTable';
import { requireAdminPage } from '@/lib/admin/guard';
import { moreStore } from '@/lib/admin/more-store';
import { store } from '@/lib/reservations/store';
import type { Reservation } from '@/components/reservation/types';

export const metadata = { title: 'Guest history | Grace Suites console' };

export default async function GuestHistoryPage() {
  const { accessToken } = await requireAdminPage();
  const [reservations, guestMeta] = await Promise.all([store.list(accessToken), moreStore.guestMeta()]);
  const guestsByEmail = new Map<string, GuestRow>();

  reservations.filter((reservation) => reservation.status !== 'cancelled').forEach((reservation: Reservation) => {
    const email = reservation.guestEmail.toLocaleLowerCase();
    const existing = guestsByEmail.get(email);
    const spent = reservation.totalAmount;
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
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Kpi key={stat.label} label={stat.label} value={String(stat.value)} note={stat.detail} />
          ))}
        </div>
        <GuestHistoryTable guests={guests} returningCount={returningCount} meta={meta} />
      </>
    </ModulePage>
  );
}
