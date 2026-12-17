'use client';

import { useMemo, useState, useTransition } from 'react';
import { Search } from 'lucide-react';
import { setReservationStatus } from '@/app/admin/actions';
import type { Reservation } from '@/components/reservation/types';
import { formatDate, nightsBetween } from '@/components/reservation/policy';
import { card, field, focusRing, muted, RES_CHIP } from './ui';
import { cn } from '@/lib/utils';

const FILTERS = ['all', 'requested', 'confirmed', 'cancelled'] as const;

export function ReservationsTable({ initial }: { initial: Reservation[] }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [q, setQ] = useState('');
  const [armed, setArmed] = useState('');
  const [error, setError] = useState('');
  const [, start] = useTransition();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length };
    FILTERS.slice(1).forEach((s) => (c[s] = rows.filter((r) => r.status === s).length));
    return c;
  }, [rows]);

  const shown = rows.filter(
    (r) => (filter === 'all' || r.status === filter) && `${r.reference} ${r.guestName} ${r.guestEmail} ${r.suite}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  function apply(ref: string, status: 'confirmed' | 'cancelled') {
    const prev = rows;
    setRows((rs) => rs.map((r) => (r.reference === ref ? { ...r, status } : r)));
    setArmed('');
    setError('');
    start(async () => {
      const res = await setReservationStatus(ref, status).catch(() => ({
        ok: false,
        message: 'Could not update that reservation. Please try again.',
      }));
      if (!res.ok) {
        setRows(prev);
        setError(res.message ?? 'Could not update that reservation. Please try again.');
      }
    });
  }

  return (
    <section className={cn(card, 'p-5 sm:p-7')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {FILTERS.map((s) => (
            <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={cn('h-9 rounded-full px-4 text-sm capitalize transition', focusRing, filter === s ? 'bg-[#c6a15b] text-[#080808]' : 'border border-white/12 text-[#d8d2c6] hover:bg-white/10')}>
              {s} <span className="opacity-60">{counts[s]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search reservations</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, reference" className={cn(field, 'pl-10')} />
        </label>
      </div>

      <p role="alert" className="mt-3 min-h-5 text-sm text-[#ff8a75]">{error}</p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <caption className="sr-only">Reservations</caption>
          <thead>
            <tr className={cn('border-b border-white/10 text-xs', muted)}>
              {['Reference', 'Guest', 'Stay', 'Suite', 'Status', 'Actions'].map((h) => (
                <th key={h} scope="col" className="px-3 py-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const n = nightsBetween(r.checkIn, r.checkOut);
              return (
                <tr key={r.reference} className="border-b border-white/[0.06] align-top">
                  <td className="px-3 py-4 font-mono text-xs text-[#e4cc96]">{r.reference}</td>
                  <td className="px-3 py-4">
                    <p className="text-[15px] text-[#fffdf8]">{r.guestName}</p>
                    <p className={cn('mt-0.5 text-xs', muted)}>{r.guestEmail}</p>
                    <p className={cn('text-xs', muted)}>{r.guestPhone}</p>
                  </td>
                  <td className="px-3 py-4">
                    <p>{formatDate(r.checkIn)}</p>
                    <p className={cn('mt-0.5 text-xs', muted)}>{n} {n === 1 ? 'night' : 'nights'}, {r.guests} {r.guests === 1 ? 'guest' : 'guests'}</p>
                  </td>
                  <td className="px-3 py-4">{r.suite}</td>
                  <td className="px-3 py-4"><span className={cn('rounded-full border px-3 py-1 text-xs capitalize', RES_CHIP[r.status])}>{r.status}</span></td>
                  <td className="px-3 py-4">
                    <div className="flex flex-wrap gap-2">
                      {r.status === 'requested' && (
                        <button type="button" onClick={() => apply(r.reference, 'confirmed')} className={cn('h-8 rounded-full bg-[#c6a15b] px-4 text-xs font-medium text-[#080808] hover:bg-[#e4cc96]', focusRing)}>Confirm</button>
                      )}
                      {r.status !== 'cancelled' &&
                        (armed === r.reference ? (
                          <button type="button" onClick={() => apply(r.reference, 'cancelled')} onBlur={() => setArmed('')} autoFocus className={cn('h-8 rounded-full border border-[#ff8a75] px-4 text-xs text-[#ff8a75] hover:bg-[#ff8a75] hover:text-[#080808]', focusRing)}>Yes, cancel</button>
                        ) : (
                          <button type="button" onClick={() => setArmed(r.reference)} className={cn('h-8 rounded-full border border-white/15 px-4 text-xs text-[#d8d2c6] hover:border-[#ff8a75] hover:text-[#ff8a75]', focusRing)}>Cancel</button>
                        ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <p className={cn('py-10 text-center text-sm', muted)}>No reservations match.</p>}
      </div>
    </section>
  );
}
