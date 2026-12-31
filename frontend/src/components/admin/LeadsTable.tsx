'use client';

import { useMemo, useState, useTransition } from 'react';
import { Mail, Phone, Search } from 'lucide-react';
import { setLeadStatus } from '@/app/admin/actions';
import { LEAD_STATUSES, type Lead, type LeadStatus } from '@/lib/admin/store';
import { card, field, focusRing, LEAD_CHIP, muted } from './ui';
import { cn } from '@/lib/utils';

const day = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(iso));

export function LeadsTable({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [filter, setFilter] = useState<'all' | LeadStatus>('all');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [, start] = useTransition();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length };
    LEAD_STATUSES.forEach((s) => (c[s] = leads.filter((l) => l.status === s).length));
    return c;
  }, [leads]);

  const shown = leads.filter(
    (l) => (filter === 'all' || l.status === filter) && `${l.name} ${l.email} ${l.interest} ${l.message}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  function change(id: string, status: LeadStatus) {
    const prev = leads;
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
    setError('');
    start(async () => {
      const res = await setLeadStatus(id, status).catch(() => ({ ok: false }));
      if (!res.ok) {
        setLeads(prev);
        setError('Could not update that lead. Please try again.');
      }
    });
  }

  return (
    <section className={cn(card, 'p-5 sm:p-7')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {(['all', ...LEAD_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={cn('h-9 rounded-full px-4 text-sm capitalize transition', focusRing, filter === s ? 'bg-[#c6a15b] text-[#080808]' : 'border border-white/12 text-[#d8d2c6] hover:bg-white/10')}
            >
              {s} <span className="opacity-60">{counts[s]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search leads</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search leads" className={cn(field, 'pl-10')} />
        </label>
      </div>

      <p role="alert" className="mt-3 min-h-5 text-sm text-[#ff8a75]">{error}</p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <caption className="sr-only">Leads</caption>
          <thead>
            <tr className={cn('border-b border-white/10 text-xs', muted)}>
              {['Lead', 'Contact', 'Interested in', 'Source', 'Status'].map((h) => (
                <th key={h} scope="col" className="px-3 py-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => {
              const initials = l.name.trim().split(/\s+/).map((p) => p[0] ?? '').slice(0, 2).join('').toUpperCase() || 'G';
              return (
              <tr key={l.id} className="group border-b border-white/[0.06] align-top transition-colors duration-200 hover:bg-white/[0.03]">
                <td className="px-3 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e8ce95] to-[#b8914a] text-xs font-semibold text-[#14100b] transition-transform duration-200 group-hover:scale-105">{initials}</span>
                    <div>
                      <p className="text-[15px] font-medium text-[#fffdf8]">{l.name}</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>{day(l.createdAt)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-4">
                  <a href={`mailto:${l.email}`} className={cn('flex items-center gap-2 hover:text-[#e4cc96]', muted)}><Mail className="size-3.5" aria-hidden />{l.email}</a>
                  {l.phone && <a href={`tel:${l.phone.replace(/\s/g, '')}`} className={cn('mt-1 flex items-center gap-2 hover:text-[#e4cc96]', muted)}><Phone className="size-3.5" aria-hidden />{l.phone}</a>}
                </td>
                <td className="max-w-[300px] px-3 py-4">
                  <p className="text-[#f4f0e8]">{l.interest}</p>
                  <p className={cn('mt-0.5 line-clamp-2 text-xs', muted)}>{l.message}</p>
                </td>
                <td className={cn('px-3 py-4', muted)}>{l.source}</td>
                <td className="px-3 py-4">
                  <label>
                    <span className="sr-only">Status for {l.name}</span>
                    <select
                      value={l.status}
                      onChange={(e) => change(l.id, e.target.value as LeadStatus)}
                      className={cn('h-9 cursor-pointer rounded-full border px-3 text-xs font-medium capitalize outline-none transition', focusRing, LEAD_CHIP[l.status])}
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-[#14110e] text-[#f4f0e8]">{s}</option>
                      ))}
                    </select>
                  </label>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <p className={cn('py-10 text-center text-sm', muted)}>No leads match.</p>}
      </div>
    </section>
  );
}
