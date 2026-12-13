import { cn } from '@/lib/utils';
import { card, eyebrow, muted, serif } from './ui';

export function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <section className={cn(card, 'p-6')}>
      <p className={eyebrow}>{label}</p>
      <p className={cn(serif, 'mt-3 text-4xl tracking-tight text-[#fffdf8]')}>{value}</p>
      <p className={cn('mt-2 text-sm', muted)}>{note}</p>
    </section>
  );
}
