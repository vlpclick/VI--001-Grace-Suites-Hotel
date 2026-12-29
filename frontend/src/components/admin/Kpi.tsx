'use client';

import { CountUp } from '@/components/effects/CountUp';
import { cn } from '@/lib/utils';
import { card, eyebrow, muted, serif } from './ui';

function renderAnimatedValue(raw: string) {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    return <CountUp to={Number(trimmed)} from={0} durationMs={650} />;
  }
  const ratioMatch = /^(\d+)(\s*\/\s*\d+)$/.exec(trimmed);
  if (ratioMatch) {
    return (
      <>
        <CountUp to={Number(ratioMatch[1])} from={0} durationMs={650} />
        {ratioMatch[2]}
      </>
    );
  }
  return raw;
}

export function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <section className={cn(card, 'p-6')}>
      <p className={eyebrow}>{label}</p>
      <p className={cn(serif, 'mt-3 text-4xl tracking-tight text-[#fffdf8]')}>
        {renderAnimatedValue(value)}
      </p>
      <p className={cn('mt-2 text-sm', muted)}>{note}</p>
    </section>
  );
}
