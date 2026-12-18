'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { GuestMeta } from '@/lib/admin/more-store';
import { focusRing, ghostBtn, moduleCard, moduleField, moduleMuted } from './ui';
import { cn } from '@/lib/utils';

export type GuestRow = {
  email: string;
  phone: string;
  name: string;
  stays: number;
  spent: number;
  lastStay: string;
  vip: boolean;
  notes: string;
};

const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
const day = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(new Date(`${value}T00:00:00`));

export function GuestHistoryTable({ guests, returningCount, meta }: { guests: GuestRow[]; returningCount: number; meta: Record<string, GuestMeta> }) {
  const [filter, setFilter] = useState<'all' | 'returning' | 'new'>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => guests.filter((guest) => {
    const matchesKind = filter === 'all' || (filter === 'returning' ? guest.stays > 1 : guest.stays === 1);
    const matchesQuery = `${guest.name} ${guest.email} ${guest.phone}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesKind && matchesQuery;
  }), [filter, guests, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <section className={cn(moduleCard, 'p-5 sm:p-7')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter guest history">
            {([
              ['all', `All (${guests.length})`],
              ['returning', `Returning (${returningCount})`],
              ['new', `New (${guests.length - returningCount})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => { setFilter(key); setPage(1); }}
                className={cn(
                  'h-9 rounded-full px-4 text-sm transition',
                  focusRing,
                  filter === key ? 'bg-[#c6a15b] text-[#080808]' : 'border border-white/12 text-[#d8d2c6] hover:bg-white/10',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Search name, email or phone</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search name, email or phone" className={cn(moduleField, 'pl-10')} />
          </label>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className={cn('border-b border-white/10 text-xs', moduleMuted)}>
                {['Guest', 'Contact', 'Stays', 'Total spent', 'Last stay'].map((heading) => <th key={heading} scope="col" className="px-3 py-3 font-normal">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map((guest) => {
                const initials = guest.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toLocaleUpperCase();
                return (
                  <tr key={guest.email} className="border-b border-white/[0.06]">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#c6a15b]/25 bg-[#c6a15b]/[0.08] text-[10px] text-[#e4cc96]">{initials}</span>
                        <div>
                          <p className="text-[15px] text-[#fffdf8]">{guest.name}</p>
                          <p className={cn('mt-0.5 text-xs', guest.stays > 1 ? 'text-emerald-300' : moduleMuted)}>{guest.stays > 1 ? 'Returning guest' : 'New guest'}{guest.vip ? ' · VIP' : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className={cn('px-3 py-4 text-xs', moduleMuted)}>
                      <p className="text-[#f4f0e8]">{guest.email}</p><p className="mt-1">{guest.phone || 'Phone not provided'}</p>
                    </td>
                    <td className="px-3 py-4 text-center text-[#f4f0e8]">{guest.stays}</td>
                    <td className="px-3 py-4 text-right font-medium text-[#e4cc96]">{money(guest.spent)}</td>
                    <td className={cn('px-3 py-4 text-right', moduleMuted)}>{day(guest.lastStay)}</td>
                  </tr>
                );
              })}
              {!shown.length && <tr><td colSpan={5} className={cn('px-3 py-10 text-center', moduleMuted)}>No guest records match your search.</td></tr>}
            </tbody>
            {shown.length > 0 && (
              <tfoot className="border-t border-white/10 text-xs font-medium text-[#e2ddd3]">
                <tr>
                  <td className="px-3 py-3">{filtered.length} {filtered.length === 1 ? 'guest' : 'guests'}</td>
                  <td />
                  <td className="px-3 py-3 text-center">{filtered.reduce((sum, guest) => sum + guest.stays, 0)}</td>
                  <td className="px-3 py-3 text-right text-[#e4cc96]">{money(filtered.reduce((sum, guest) => sum + guest.spent, 0))}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className={cn('mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs', moduleMuted)}>
          <span>Rows per page: {pageSize} · {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} className={cn(ghostBtn, 'h-9 px-4 text-xs disabled:opacity-40')}>Previous</button>
            <span>Page {page} of {pageCount}</span>
            <button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} className={cn(ghostBtn, 'h-9 px-4 text-xs disabled:opacity-40')}>Next</button>
          </div>
        </div>
      </section>
    </>
  );
}
