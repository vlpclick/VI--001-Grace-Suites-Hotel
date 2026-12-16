'use client';

import { useState, useTransition } from 'react';
import { saveRates } from '@/app/admin/actions';
import type { Rate } from '@/lib/admin/rates-store';
import { SUITE_LIST } from '@/components/suites/suites-data';
import { card, field, focusRing, goldBtn, ghostBtn, muted, serif, eyebrow } from './ui';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
type RateDraft = { id: string; rate: Rate };
const toDrafts = (rates: Rate[]): RateDraft[] => rates.map((rate) => ({ id: rate.suite, rate }));

function Num({ id, label, value, onChange, suffix, min = 0 }: { id: string; label: string; value: number; onChange: (n: number) => void; suffix?: string; min?: number }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className={cn('text-xs', muted)}>{label}</label>
      <div className="relative">
        <input id={id} type="number" inputMode="numeric" min={min} value={Number.isNaN(value) ? '' : value} onChange={(e) => onChange(e.target.valueAsNumber)} className={cn(field, 'tabular-nums', suffix && 'pr-12')} />
        {suffix && <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-[#8a8378]">{suffix}</span>}
      </div>
    </div>
  );
}

export function RatesEditor({ initial }: { initial: Rate[] }) {
  const [saved, setSaved] = useState(initial);
  const [rates, setRates] = useState(() => toDrafts(initial));
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  const values = rates.map(({ rate }) => rate);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const set = (id: string, patch: Partial<Rate>) => {
    setMsg('');
    setRates((rows) => rows.map((row) => row.id === id ? { ...row, rate: { ...row.rate, ...patch } } : row));
  };

  function save() {
    const invalidValues = values.some((rate) =>
      !Number.isSafeInteger(rate.singleRate) ||
      rate.singleRate < 0 ||
      !Number.isSafeInteger(rate.doubleRate) ||
      rate.doubleRate < 0 ||
      !Number.isSafeInteger(rate.units) ||
      rate.units < 0 ||
      rate.units > 500,
    );
    if (invalidValues) {
      setMsg('Enter valid non-negative rates and an inventory count up to 500.');
      return;
    }

    const clean = values.map((r) => ({ ...r, suite: r.suite.trim(), active: Boolean(r.active) }));
    start(async () => {
      const res = await saveRates(clean).catch(() => ({ ok: false, message: 'Could not save. Please try again.' }));
      if (res.ok) {
        setRates(toDrafts(clean));
        setSaved(clean);
        setMsg('Rates saved.');
      } else setMsg(res.message ?? 'Could not save. Please try again.');
    });
  }

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={cn('text-sm', muted)}>Manage the configured room types, inventory, and occupancy rates.</p>
      </div>

      {rates.map(({ id: rowId, rate: r }) => {
        const meta = SUITE_LIST.find((s) => s.name === r.suite);
        const id = rowId;
        return (
          <section key={rowId} className={cn(card, 'p-6 sm:p-8', !r.active && 'opacity-70')}>
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-5">
                {meta && <div aria-hidden className="size-16 flex-none rounded-2xl border border-white/10 bg-cover" style={{ backgroundImage: `url("${meta.image}")`, backgroundPosition: meta.position }} />}
                <div>
                  <h2 className={cn(serif, 'text-2xl tracking-tight text-[#fffdf8] sm:text-3xl')}>{r.suite}</h2>
                  <p className={cn('mt-1 text-sm', muted)}>{meta ? `${meta.size}, ${meta.bed}, sleeps ${meta.sleeps.replace(' guests', '')}` : ''}</p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={r.active}
                aria-label={`${r.suite} is ${r.active ? 'on sale' : 'off sale'}`}
                onClick={() => set(rowId, { active: !r.active })}
                className={cn('flex h-9 items-center gap-3 rounded-full border border-white/12 pr-4 pl-1.5 text-sm transition', focusRing)}
              >
                <span className={cn('relative h-6 w-11 rounded-full transition', r.active ? 'bg-[#c6a15b]' : 'bg-white/15')}>
                  <span className={cn('absolute top-0.5 size-5 rounded-full bg-[#080808] transition-all', r.active ? 'left-[22px]' : 'left-0.5 !bg-[#aaa398]')} />
                </span>
                {r.active ? 'On sale' : 'Off sale'}
              </button>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Num id={`${id}-single`} label="Single occupancy rate per night" suffix="₹" value={r.singleRate} onChange={(n) => set(rowId, { singleRate: n })} />
              <Num id={`${id}-double`} label="Double occupancy rate per night" suffix="₹" value={r.doubleRate} onChange={(n) => set(rowId, { doubleRate: n })} />
              <Num id={`${id}-units`} label="Rooms of this type" value={r.units} onChange={(n) => set(rowId, { units: n })} />
            </div>

            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-5">
              <div><dt className={eyebrow}>Single</dt><dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(r.singleRate)}</dd></div>
              <div><dt className={eyebrow}>Double</dt><dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(r.doubleRate)}</dd></div>
            </dl>
          </section>
        );
      })}

      <div role="status" className={cn(card, 'fixed inset-x-3 bottom-24 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-full px-5 py-3 transition md:bottom-6', dirty || msg ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0')}>
        <p className={cn('text-sm', dirty ? 'text-[#f4f0e8]' : 'text-[#e4cc96]')}>{dirty ? 'You have unsaved changes' : msg}</p>
        {dirty && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setRates(toDrafts(saved))} className={cn(ghostBtn, 'h-9 px-4')}>Discard</button>
            <button type="button" onClick={save} disabled={pending} className={cn(goldBtn, 'h-9 px-5')}>{pending ? 'Saving' : 'Save changes'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
