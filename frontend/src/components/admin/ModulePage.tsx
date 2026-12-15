import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ConsoleShell } from '@/components/admin/ConsoleShell';
import { serif } from '@/components/admin/ui';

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
      <div className="min-h-full space-y-6 rounded-[24px] border border-white/10 bg-[#0f0f0f]/95 p-4 text-[#f4f0e8] shadow-[0_12px_36px_rgb(0_0_0/30%)] sm:p-6 lg:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#a9854f]">Grace Suites · Operations</p>
            <h1 className={`mt-2 text-3xl tracking-tight sm:text-4xl ${serif}`}>{title}</h1>
            <p className="mt-2 text-sm text-[#aaa398]">{subtitle}</p>
          </div>
          <Link href="/admin/modules" className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-4 text-sm text-[#f4f0e8] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6a15b]">
            <ArrowLeft className="size-4" aria-hidden />
            All modules
          </Link>
        </header>
        {children}
      </div>
    </ConsoleShell>
  );
}
