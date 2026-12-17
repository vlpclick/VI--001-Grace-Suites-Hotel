import { ModulePage } from '@/components/admin/ModulePage';
import { StaffManager } from '@/components/admin/StaffManager';
import { requireAdminPage } from '@/lib/admin/guard';
import { moreStore } from '@/lib/admin/more-store';

export const metadata = { title: 'Users & staff | Grace Suites console' };

export default async function StaffPage() {
  await requireAdminPage();
  const [staff, roles] = await Promise.all([moreStore.staff(), moreStore.roles()]);

  return (
    <ModulePage title="Users & staff" subtitle="Manage team accounts, roles, departments and shifts.">
      <StaffManager initial={staff} roles={roles} />
    </ModulePage>
  );
}
