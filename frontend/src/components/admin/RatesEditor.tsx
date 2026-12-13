'use client';

import { useRef, useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { saveRates } from '@/app/admin/actions';
import type { Rate } from '@/lib/admin/store';
import { SUITE_LIST } from '@/components/suites/suites-data';
import { card, field, focusRing, goldBtn, ghostBtn, muted, serif, eyebrow } from './ui';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
type RateDraft = { id: string; rate: Rate; isNew: boolean };
const toDrafts = (rates: Rate[]): RateDraft[] => rates.map((rate, index) => ({ id: `room-${index}`, rate, isNew: false }));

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
  const nextId = useRef(initial.length);
  const values = rates.map(({ rate }) => rate);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const set = (id: string, patch: Partial<Rate>) => {
    setMsg('');
    setRates((rows) => rows.map((row) => row.id === id ? { ...row, rate: { ...row.rate, ...patch } } : row));
  };

  function addRoom() {
    const names = new Set(values.map((rate) => rate.suite.toLocaleLowerCase()));
    let suite = 'New room';
    let suffix = 2;
    while (names.has(suite.toLocaleLowerCase())) suite = `New room ${suffix++}`;
    setRates((rows) => [...rows, {
      id: `new-room-${nextId.current++}`,
      rate: { suite, base: 0, weekendPct: 20, units: 1, minNights: 1, active: true },
      isNew: true,
    }]);
    setMsg('');
  };

  function save() {
    const names = new Set<string>();
    const invalidName = values.some(({ suite }) => {
      const name = suite.trim();
      const normalized = name.toLocaleLowerCase();
      if (!name || name.length > 80 || names.has(normalized)) return true;
      names.add(normalized);
      return false;
    });
    if (invalidName) {
      setMsg('Room names must be unique and no longer than 80 characters.');
      return;
    }

    const clean = values.map((r) => ({
      ...r,
      suite: r.suite.trim(),
      base: r.base || 0,
      weekendPct: r.weekendPct || 0,
      units: r.units || 0,
      minNights: r.minNights || 1,
    }));
    start(async () => {
      const res = await saveRates(clean).catch(() => ({ ok: false, message: 'Could not save. Please try again.' }));
      if (res.ok) {
        setRates((rows) => rows.map((row, index) => ({ ...row, rate: clean[index], isNew: false })));
        setSaved(clean);
        setMsg('Rates saved.');
      } else setMsg(res.message ?? 'Could not save. Please try again.');
    });
  }

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={cn('text-sm', muted)}>Manage room types, availability, and nightly rates.</p>
        <button type="button" onClick={addRoom} className={goldBtn}>
          <Plus className="size-4" aria-hidden />
          Add another room
        </button>
      </div>

      {rates.map(({ id: rowId, rate: r, isNew }) => {
        const meta = SUITE_LIST.find((s) => s.name === r.suite);
        const weekend = Math.round(r.base * (1 + r.weekendPct / 100));
        const id = rowId;
        return (
          <section key={rowId} className={cn(card, 'p-6 sm:p-8', !r.active && 'opacity-70')}>
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-5">
                {meta && <div aria-hidden className="size-16 flex-none rounded-2xl border border-white/10 bg-cover" style={{ backgroundImage: `url("${meta.image}")`, backgroundPosition: meta.position }} />}
                <div>
                  {isNew ? (
                    <div className="grid gap-1.5">
                      <label htmlFor={`${id}-name`} className={cn('text-xs', muted)}>Room type name</label>
                      <input id={`${id}-name`} value={r.suite} maxLength={80} onChange={(e) => set(rowId, { suite: e.target.value })} className={cn(field, 'max-w-sm')} />
                    </div>
                  ) : (
                    <h2 className={cn(serif, 'text-2xl tracking-tight text-[#fffdf8] sm:text-3xl')}>{r.suite}</h2>
                  )}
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

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Num id={`${id}-base`} label="Weekday rate per night" suffix="₹" value={r.base} onChange={(n) => set(rowId, { base: n })} />
              <Num id={`${id}-wk`} label="Weekend uplift (Fri, Sat)" suffix="%" value={r.weekendPct} onChange={(n) => set(rowId, { weekendPct: n })} />
              <Num id={`${id}-units`} label="Rooms of this type" value={r.units} onChange={(n) => set(rowId, { units: n })} />
              <Num id={`${id}-min`} label="Minimum nights" min={1} value={r.minNights} onChange={(n) => set(rowId, { minNights: n })} />
            </div>

            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-5">
              <div><dt className={eyebrow}>Weekday</dt><dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(r.base || 0)}</dd></div>
              <div><dt className={eyebrow}>Weekend</dt><dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(weekend || 0)}</dd></div>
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
