import { PageHeader } from '@/components/admin/PageHeader';
import { ReservationsTable } from '@/components/admin/ReservationsTable';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { store } from '@/lib/reservations/store';

export const metadata = { title: 'Reservations | Grace Suites console' };

export default async function ReservationsPage() {
  return (
    <ConsoleShell>
      <>
      <PageHeader title="Reservations" subtitle="Requests from your booking form. Confirm or cancel them here." />
      <ReservationsTable initial={await store.list()} />
      </>
    </ConsoleShell>
  );
}
