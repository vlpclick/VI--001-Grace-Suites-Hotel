import { PageHeader } from '@/components/admin/PageHeader';
import { LeadsTable } from '@/components/admin/LeadsTable';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { leadsStore } from '@/lib/admin/leads-store';

export const metadata = { title: 'Leads | Grace Suites console' };

export default async function LeadsPage() {
  return (
    <ConsoleShell>
      <>
      <PageHeader title="Leads" subtitle="Enquiries from your website, calls and WhatsApp." />
      <LeadsTable initial={await leadsStore.list()} />
      </>
    </ConsoleShell>
  );
}
