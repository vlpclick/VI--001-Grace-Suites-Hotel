import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { PageHeader } from '@/components/admin/PageHeader';
import { eyebrow, ghostBtn } from '@/components/admin/ui';

export function ModulePage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <ConsoleShell>
      <>
        <div className="px-2 pt-2 sm:px-4">
          <p className={eyebrow}>Grace Suites · Operations</p>
        </div>
        <PageHeader title={title} subtitle={subtitle}>
          <Link href="/admin/modules" className={ghostBtn}>
            <ArrowLeft className="size-4" aria-hidden />
            All modules
          </Link>
        </PageHeader>
        {children}
      </>
    </ConsoleShell>
  );
}
