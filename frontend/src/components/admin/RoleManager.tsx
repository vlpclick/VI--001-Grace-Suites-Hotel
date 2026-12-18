'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, RefreshCw, Search, Shield, Trash2 } from 'lucide-react';
import { deleteAdminRole, saveAdminRole } from '@/app/admin/actions';
import { LEVELS, MODULES, type Level, type Module } from '@/lib/admin/constants';
import type { Role, Staff } from '@/lib/admin/more-store';
import { moduleButton, moduleCard, moduleField, moduleGhostButton, moduleMuted, serif } from './ui';
import { cn } from '@/lib/utils';

type Draft = { id?: string; name: string; description: string; perms: Partial<Record<Module, Level>> };
const newDraft = (): Draft => ({ name: '', description: '', perms: {} });
const department: Record<string, string> = {
  owner: 'Executive',
  manager: 'Operations',
  'front-desk': 'Reception',
  revenue: 'Revenue',
  viewer: 'General',
};

export function RoleManager({ initial, staff }: { initial: Role[]; staff: Staff[] }) {
  const router = useRouter();
  const [roles, setRoles] = useState(initial);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const assignedCount = (id: string) => staff.filter((member) => member.roleId === id).length;
  const filtered = useMemo(
    () => roles.filter((role) => `${role.name} ${role.id} ${role.description}`.toLowerCase().includes(query.trim().toLowerCase())),
    [query, roles],
  );

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setMessage('');
    startTransition(async () => {
      const result = await saveAdminRole(draft);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setRoles((current) => {
        const exists = current.some((role) => role.id === result.role.id);
        return exists ? current.map((role) => role.id === result.role.id ? result.role : role) : [...current, result.role];
      });
      setDraft(null);
      router.refresh();
    });
  }

  function remove(role: Role) {
    if (!window.confirm(`Delete the ${role.name} role?`)) return;
    setMessage('');
    startTransition(async () => {
      const result = await deleteAdminRole(role.id);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setRoles((current) => current.filter((item) => item.id !== role.id));
      router.refresh();
    });
  }

  return (
    <>
      <section id="roles-table" className={cn(moduleCard, 'p-5 sm:p-7')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search roles</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search roles..." className={cn(moduleField, 'pl-10')} />
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => router.refresh()} className={moduleGhostButton}>
              <RefreshCw className="size-4" aria-hidden /> Refresh
            </button>
            <button type="button" onClick={() => { setMessage(''); setDraft(newDraft()); }} className={moduleButton}>
              <Plus className="size-4" aria-hidden /> Add role
            </button>
          </div>
        </div>

        {message && <p role="alert" className="mt-3 text-sm text-[#ff8a75]">{message}</p>}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className={cn('border-b border-white/10 text-xs', moduleMuted)}>
                {['Role name & code', 'Department', 'Description', 'Assigned users', 'Permissions', 'Type', 'Actions'].map((heading) => (
                  <th key={heading} scope="col" className="px-3 py-3 font-normal">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((role) => {
                const permissions = MODULES.filter((module) => role.perms[module] !== 'none').length;
                const assigned = assignedCount(role.id);
                return (
                  <tr key={role.id} className="border-b border-white/[0.06]">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#c6a15b]/25 bg-[#c6a15b]/[0.08] text-[#e4cc96]"><Shield className="size-5" aria-hidden /></span>
                        <div>
                          <p className="text-[15px] text-[#fffdf8]">{role.name}</p>
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-[#c6a15b]">{role.id.replace(/-/g, '_')}</p>
                        </div>
                      </div>
                    </td>
                    <td className={cn('px-3 py-4', moduleMuted)}>{department[role.id] ?? 'Custom'}</td>
                    <td className={cn('max-w-[260px] px-3 py-4', moduleMuted)}><span className="block truncate">{role.description}</span></td>
                    <td className={cn('px-3 py-4', moduleMuted)}>{assigned} {assigned === 1 ? 'user' : 'users'}</td>
                    <td className={cn('px-3 py-4', moduleMuted)}>{role.locked ? `Full access (${MODULES.length})` : `${permissions} / ${MODULES.length}`}</td>
                    <td className="px-3 py-4">
                      <span className={cn('rounded-full px-3 py-1 text-xs', role.locked ? 'border border-white/15 text-[#d0cbc1]' : 'bg-[#c6a15b]/15 text-[#e4cc96]')}>
                        {role.locked ? 'System' : 'Custom'}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" disabled={role.locked} onClick={() => { setMessage(''); setDraft({ id: role.id, name: role.name, description: role.description, perms: { ...role.perms } }); }} className={cn(moduleGhostButton, 'h-9 px-3.5 text-xs')}>
                          <Pencil className="size-3.5" aria-hidden /> Edit
                        </button>
                        <button type="button" disabled={role.locked || assigned > 0} title={assigned ? 'Reassign staff before deleting this role' : role.locked ? 'System role' : 'Delete role'} onClick={() => remove(role)} className="grid size-9 place-items-center rounded-full text-rose-300 hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-30">
                          <Trash2 className="size-4" aria-hidden />
                          <span className="sr-only">Delete {role.name}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && <tr><td colSpan={7} className={cn('px-3 py-10 text-center', moduleMuted)}>No roles match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {draft && (
        <div className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="my-auto max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#c6a15b]/25 bg-[#14110e]/95 p-6 text-[#f4f0e8] shadow-2xl backdrop-blur-2xl sm:p-8">
            <h2 className={cn(serif, 'text-3xl text-[#fffdf8]')}>{draft.id ? 'Edit role' : 'Add role'}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Role name
                <input required maxLength={60} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Description
                <input maxLength={240} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className={moduleField} />
              </label>
            </div>
            <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0d0b09]/60">
              {MODULES.map((module) => (
                <label key={module} className="flex items-center justify-between gap-4 px-4 py-3 text-sm text-[#e2ddd3]">
                  {module}
                  <select value={draft.perms[module] ?? 'none'} onChange={(event) => setDraft({ ...draft, perms: { ...draft.perms, [module]: event.target.value as Level } })} className={cn(moduleField, 'max-w-36 cursor-pointer')}>
                    {LEVELS.map((level) => <option key={level} value={level} className="bg-[#14110e] text-[#f4f0e8]">{level}</option>)}
                  </select>
                </label>
              ))}
            </div>
            {message && <p role="alert" className="mt-4 text-sm text-[#ff8a75]">{message}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDraft(null)} className={moduleGhostButton}>Cancel</button>
              <button type="submit" disabled={pending} className={moduleButton}>{pending ? 'Saving…' : 'Save role'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
