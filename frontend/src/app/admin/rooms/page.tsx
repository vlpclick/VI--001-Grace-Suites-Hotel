import { PageHeader } from '@/components/admin/PageHeader';
import { RatesEditor } from '@/components/admin/RatesEditor';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { requireAdminPage } from '@/lib/admin/guard';
import { ratesStore } from '@/lib/admin/rates-store';

export const metadata = { title: 'Rooms & rates | Grace Suites console' };

export default async function RoomsPage() {
  const { accessToken } = await requireAdminPage();
  return (
    <ConsoleShell>
      <>
      <PageHeader title="Rooms & rates" subtitle="Manage suite tariffs, cover photos, descriptions, and room inventory." />
      <RatesEditor initial={await ratesStore.list(accessToken)} />
      </>
    </ConsoleShell>
  );
}
