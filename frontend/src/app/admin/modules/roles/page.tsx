import { ModulePage } from '@/components/admin/ModulePage';
import { RoleManager } from '@/components/admin/RoleManager';
import { requireAdminPage } from '@/lib/admin/guard';
import { moreStore } from '@/lib/admin/more-store';

export const metadata = { title: 'Roles & access | Grace Suites console' };

export default async function RolesPage() {
  await requireAdminPage();
  const [roles, staff] = await Promise.all([moreStore.roles(), moreStore.staff()]);

  return (
    <ModulePage title="Roles & access" subtitle="Control module permissions for every team role.">
      <RoleManager initial={roles} staff={staff} />
    </ModulePage>
  );
}
