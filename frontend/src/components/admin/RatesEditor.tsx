'use client';

import { useState, useTransition } from 'react';
import { RefreshCw } from 'lucide-react';
import { saveRates, syncRoomsCatalog } from '@/app/admin/actions';
import type { Rate } from '@/lib/admin/rates-store';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  SUITE_GALLERY_CHOICES,
  SUITE_LIST,
} from '@/components/suites/suites-data';
import { card, field, focusRing, goldBtn, ghostBtn, muted, serif, eyebrow } from './ui';
import { cn } from '@/lib/utils';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
type RateDraft = { id: string; rate: Rate };
const toDrafts = (rates: Rate[]): RateDraft[] =>
  rates.map((rate) => ({ id: rate.slug ?? rate.suite, rate }));

function Num({
  id,
  label,
  value,
  onChange,
  suffix,
  min = 0,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  min?: number;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className={cn('text-xs', muted)}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          value={Number.isNaN(value) ? '' : value}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className={cn(field, 'tabular-nums', suffix && 'pr-12')}
        />
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-[#8a8378]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function RatesEditor({ initial }: { initial: Rate[] }) {
  const [saved, setSaved] = useState(initial);
  const [rates, setRates] = useState(() => toDrafts(initial));
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  const [syncing, startSync] = useTransition();
  const values = rates.map(({ rate }) => rate);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const set = (id: string, patch: Partial<Rate>) => {
    setMsg('');
    setRates((rows) =>
      rows.map((row) => (row.id === id ? { ...row, rate: { ...row.rate, ...patch } } : row)),
    );
  };

  function save() {
    const invalidValues = values.some(
      (rate) =>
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

    const clean = values.map((r) => ({
      ...r,
      suite: r.suite.trim(),
      active: Boolean(r.active),
      description: r.description?.trim() ?? '',
      image: r.image?.trim() || '/images/gallery/684714058.jpg',
    }));
    start(async () => {
      const res = await saveRates(clean).catch(() => ({
        ok: false,
        message: 'Could not save. Please try again.',
      }));
      if (res.ok) {
        const updated = 'rates' in res && res.rates ? res.rates : clean;
        setRates(toDrafts(updated));
        setSaved(updated);
        setMsg('Rates, descriptions, and images saved.');
      } else {
        setMsg(res.message ?? 'Could not save. Please try again.');
      }
    });
  }

  function syncOfficialCatalog() {
    setMsg('');
    startSync(async () => {
      const res = await syncRoomsCatalog().catch(() => ({
        ok: false as const,
        message: 'Could not sync room catalog.',
      }));
      if (res.ok) {
        setRates(toDrafts(res.rates));
        setSaved(res.rates);
        setMsg('Synced official Grace Suites tariff and room photos.');
      } else {
        setMsg(res.message ?? 'Could not sync room catalog.');
      }
    });
  }

  return (
    <div className="space-y-5 pb-24">
      <div className={cn(card, 'flex flex-wrap items-center justify-between gap-4 p-5')}>
        <div className="space-y-1">
          <p className="text-sm text-[#fffdf8]">
            Official Tariff &amp; Policy Reference
          </p>
          <p className={cn('text-xs', muted)}>
            Check-in {CHECK_IN_DISPLAY} · Check-out {CHECK_OUT_DISPLAY} · Extra person{' '}
            {inr(EXTRA_PERSON_CHARGE)} / night · Taxes extra
          </p>
        </div>
        <button
          type="button"
          onClick={syncOfficialCatalog}
          disabled={syncing || pending}
          className={cn(ghostBtn, 'h-10 gap-2 px-4 text-xs')}
        >
          <RefreshCw className={cn('size-3.5', syncing && 'animate-spin')} aria-hidden />
          {syncing ? 'Syncing…' : 'Sync official tariff & photos'}
        </button>
      </div>

      {!rates.length && (
        <section className={cn(card, 'p-8 text-center')}>
          <p className="text-sm text-[#fffdf8]">No rooms found in PostgreSQL yet.</p>
          <p className={cn('mt-1 text-xs', muted)}>
            Click &ldquo;Sync official tariff &amp; photos&rdquo; above to seed Executive Premium,
            Executive Premium Suite, and MVR Executive Premium Suite.
          </p>
        </section>
      )}

      {rates.map(({ id: rowId, rate: r }) => {
        const meta = SUITE_LIST.find((s) => s.slug === r.slug || s.name === r.suite);
        const previewImage = r.image || meta?.image || '/images/gallery/684714058.jpg';
        const id = rowId;

        return (
          <section key={rowId} className={cn(card, 'p-6 sm:p-8', !r.active && 'opacity-70')}>
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="flex flex-wrap items-center gap-5">
                <div
                  aria-hidden
                  className="h-24 w-36 flex-none rounded-2xl border border-white/12 bg-cover bg-center"
                  style={{
                    backgroundImage: `url("${previewImage}")`,
                    backgroundPosition: meta?.position ?? 'center',
                  }}
                />
                <div>
                  <h2 className={cn(serif, 'text-2xl tracking-tight text-[#fffdf8] sm:text-3xl')}>
                    {r.suite}
                  </h2>
                  <p className={cn('mt-1 text-sm', muted)}>
                    {meta ? `${meta.size} · ${meta.bed} · ${meta.view}` : 'Configured room category'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={r.active}
                aria-label={`${r.suite} is ${r.active ? 'on sale' : 'off sale'}`}
                onClick={() => set(rowId, { active: !r.active })}
                className={cn(
                  'flex h-9 items-center gap-3 rounded-full border border-white/12 pr-4 pl-1.5 text-sm transition',
                  focusRing,
                )}
              >
                <span
                  className={cn(
                    'relative h-6 w-11 rounded-full transition',
                    r.active ? 'bg-[#c6a15b]' : 'bg-white/15',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 size-5 rounded-full bg-[#080808] transition-all',
                      r.active ? 'left-[22px]' : 'left-0.5 !bg-[#aaa398]',
                    )}
                  />
                </span>
                {r.active ? 'On sale' : 'Off sale'}
              </button>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Num
                id={`${id}-single`}
                label="Single occupancy rate per night"
                suffix="₹"
                value={r.singleRate}
                onChange={(n) => set(rowId, { singleRate: n })}
              />
              <Num
                id={`${id}-double`}
                label="Double occupancy rate per night"
                suffix="₹"
                value={r.doubleRate}
                onChange={(n) => set(rowId, { doubleRate: n })}
              />
              <Num
                id={`${id}-units`}
                label="Rooms of this type"
                value={r.units}
                onChange={(n) => set(rowId, { units: n })}
              />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="grid gap-1.5">
                <label htmlFor={`${id}-image-select`} className={cn('text-xs', muted)}>
                  Suite cover photo
                </label>
                <select
                  id={`${id}-image-select`}
                  value={
                    SUITE_GALLERY_CHOICES.some((c) => c.src === previewImage)
                      ? previewImage
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') {
                      set(rowId, { image: e.target.value });
                    }
                  }}
                  className={cn(field, 'cursor-pointer')}
                >
                  {SUITE_GALLERY_CHOICES.map((choice) => (
                    <option key={choice.src} value={choice.src} className="bg-[#14110e]">
                      {choice.label} ({choice.src.split('/').pop()})
                    </option>
                  ))}
                  <option value="custom" className="bg-[#14110e]">
                    Custom path / URL
                  </option>
                </select>
                <input
                  id={`${id}-image`}
                  type="text"
                  aria-label={`${r.suite} photo path or URL`}
                  value={previewImage}
                  onChange={(e) => set(rowId, { image: e.target.value })}
                  placeholder="/images/gallery/684714058.jpg"
                  className={cn(field, 'mt-1 font-mono text-xs')}
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor={`${id}-desc`} className={cn('text-xs', muted)}>
                  Suite description
                </label>
                <textarea
                  id={`${id}-desc`}
                  rows={3}
                  maxLength={1000}
                  value={r.description ?? meta?.description ?? ''}
                  onChange={(e) => set(rowId, { description: e.target.value })}
                  className={cn(field, 'h-auto min-h-[88px] py-2.5 leading-6')}
                />
              </div>
            </div>

            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-5">
              <div>
                <dt className={eyebrow}>Single</dt>
                <dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(r.singleRate)}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Double</dt>
                <dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>{inr(r.doubleRate)}</dd>
              </div>
              <div>
                <dt className={eyebrow}>Extra person</dt>
                <dd className={cn(serif, 'mt-1 text-2xl text-[#e4cc96]')}>
                  {inr(EXTRA_PERSON_CHARGE)}
                </dd>
              </div>
            </dl>
          </section>
        );
      })}

      <div
        role="status"
        className={cn(
          card,
          'fixed inset-x-3 bottom-24 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-full px-5 py-3 transition md:bottom-6',
          dirty || msg ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
        )}
      >
        <p className={cn('text-sm', dirty ? 'text-[#f4f0e8]' : 'text-[#e4cc96]')}>
          {dirty ? 'You have unsaved changes' : msg}
        </p>
        {dirty && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRates(toDrafts(saved))}
              className={cn(ghostBtn, 'h-9 px-4')}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={save}
              disabled={pending}
              className={cn(goldBtn, 'h-9 px-5')}
            >
              {pending ? 'Saving' : 'Save changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
