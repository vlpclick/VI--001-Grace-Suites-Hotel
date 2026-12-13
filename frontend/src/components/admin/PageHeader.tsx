import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { muted, serif } from './ui';

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 px-2 py-3 sm:px-4">
      <div>
        <h1 className={cn(serif, 'text-4xl tracking-tight text-[#fffdf8] sm:text-5xl')}>{title}</h1>
        <p className={cn('mt-2 text-sm sm:text-[15px]', muted)}>{subtitle}</p>
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </header>
  );
}
