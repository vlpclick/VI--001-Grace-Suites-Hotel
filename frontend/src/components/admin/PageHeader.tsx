import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { muted, serif } from './ui';

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 px-1 pb-1 pt-2">
      <div>
        <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e4cc96]/80">
          <span aria-hidden className="inline-block h-px w-4 bg-[#c6a15b]" />
          Grace Suites Console
        </p>
        <h1 className={cn(serif, 'mt-1.5 text-3xl font-normal tracking-tight text-[#fffdf8] sm:text-[42px] sm:leading-[1.08]')}>
          {title}
        </h1>
        <p className={cn('mt-1.5 text-sm', muted)}>{subtitle}</p>
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </header>
  );
}
