'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Pencil, Phone, Search, Trash2, UserRoundPlus } from 'lucide-react';
import { deleteAdminStaff, saveAdminStaff } from '@/app/admin/actions';
import type { Role, Staff } from '@/lib/admin/more-store';
import { moduleButton, moduleCard, moduleField, moduleGhostButton, moduleMuted } from './ui';
import { cn } from '@/lib/utils';

type StaffDraft = Omit<Staff, 'id' | 'lastActive' | 'owner'> & { id?: string };
const emptyDraft = (): StaffDraft => ({ name: '', email: '', roleId: '', status: 'invited', phone: '', department: '', shift: '' });
const statusClass: Record<Staff['status'], string> = {
  active: 'bg-emerald-400/10 text-emerald-300',
  invited: 'bg-amber-400/10 text-amber-300',
  deactivated: 'bg-white/10 text-[#aaa398]',
};

export function StaffManager({ initial, roles }: { initial: Staff[]; roles: Role[] }) {
  const router = useRouter();
  const [staff, setStaff] = useState(initial);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [draft, setDraft] = useState<StaffDraft | null>(null);
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => staff.filter((member) => {
    const matchesText = `${member.name} ${member.email} ${member.phone ?? ''} ${member.department ?? ''}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesText && (roleFilter === 'all' || member.roleId === roleFilter) && (statusFilter === 'all' || member.status === statusFilter);
  }), [query, roleFilter, staff, statusFilter]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setMessage('');
    startTransition(async () => {
      const result = await saveAdminStaff(draft);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setStaff((current) => {
        const exists = current.some((member) => member.id === result.member.id);
        return exists ? current.map((member) => member.id === result.member.id ? result.member : member) : [...current, result.member];
      });
      setDraft(null);
      router.refresh();
    });
  }

  function remove(member: Staff) {
    if (!window.confirm(`Remove ${member.name} from the team?`)) return;
    setMessage('');
    startTransition(async () => {
      const result = await deleteAdminStaff(member.id);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setStaff((current) => current.filter((item) => item.id !== member.id));
      router.refresh();
    });
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Team members', staff.length],
          ['Active', staff.filter((member) => member.status === 'active').length],
          ['Invitations pending', staff.filter((member) => member.status === 'invited').length],
        ].map(([label, count]) => (
          <section key={label} className={cn(moduleCard, 'px-5 py-4')}>
            <p className={cn('text-[10px] uppercase tracking-[0.12em]', moduleMuted)}>{label}</p>
            <p className="mt-1 font-heading text-3xl text-[#f4f0e8]">{count}</p>
          </section>
        ))}
      </div>

      <section className={cn(moduleCard, 'flex flex-wrap items-center gap-3 p-3 sm:p-4')}>
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search users</span>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users..." className={cn(moduleField, 'pl-10')} />
        </label>
        <label>
          <span className="sr-only">Filter by role</span>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className={cn(moduleField, 'min-w-36')}>
            <option value="all">All roles</option>
            {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={cn(moduleField, 'min-w-36')}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="deactivated">Deactivated</option>
          </select>
        </label>
        <button type="button" onClick={() => { setMessage(''); setDraft(emptyDraft()); }} className={moduleButton}>
          <UserRoundPlus className="size-4" aria-hidden /> Add user
        </button>
      </section>

      {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}

      <section className={cn(moduleCard, 'overflow-hidden')}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wide text-[#aaa398]">
              <tr>
                {['User', 'Contact', 'Role', 'Department', 'Shift', 'Status', 'Actions'].map((heading) => (
                  <th key={heading} scope="col" className="px-5 py-4 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => {
                const role = roles.find((item) => item.id === member.roleId);
                const initials = member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toLocaleUpperCase();
                return (
                  <tr key={member.id} className="border-t border-white/10">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#c6a15b] font-heading text-sm font-semibold text-[#080808]">{initials}</span>
                        <div>
                          <p className="font-semibold text-[#f4f0e8]">{member.name}{member.owner ? ' · Owner' : ''}</p>
                          <p className="mt-1 text-[10px] uppercase tracking-wide text-[#c6a15b]">{member.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#aaa398]">
                      <a href={`mailto:${member.email}`} className="flex items-center gap-2 hover:text-[#e4cc96]"><Mail className="size-3.5" aria-hidden />{member.email}</a>
                      {member.phone && <a href={`tel:${member.phone.replace(/\s/g, '')}`} className="mt-1 flex items-center gap-2 text-xs hover:text-[#e4cc96]"><Phone className="size-3.5" aria-hidden />{member.phone}</a>}
                    </td>
                    <td className="px-5 py-4"><span className="rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/[0.08] px-3 py-1.5 text-xs text-[#e4cc96]">{role?.name ?? 'Unassigned'}</span></td>
                    <td className="px-5 py-4 text-[#aaa398]">{member.department || '—'}</td>
                    <td className="px-5 py-4 text-[#aaa398]">{member.shift || '—'}</td>
                    <td className="px-5 py-4"><span className={cn('rounded-full px-3 py-1.5 text-xs font-medium capitalize', statusClass[member.status])}>{member.status}</span></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" disabled={member.owner} onClick={() => { setMessage(''); setDraft({ id: member.id, name: member.name, email: member.email, roleId: member.roleId, status: member.status, phone: member.phone ?? '', department: member.department ?? '', shift: member.shift ?? '' }); }} className={cn(moduleGhostButton, 'min-h-9 px-3 text-xs')}>
                          <Pencil className="size-3.5" aria-hidden /> Edit
                        </button>
                        <button type="button" disabled={member.owner} onClick={() => remove(member)} title={member.owner ? 'Owner account cannot be removed' : 'Remove user'} className="grid size-9 place-items-center rounded-lg text-rose-300 hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-30">
                          <Trash2 className="size-4" aria-hidden /><span className="sr-only">Remove {member.name}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && <tr><td colSpan={7} className={cn('px-5 py-10 text-center', moduleMuted)}>No users match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-white/10 bg-white/[0.03] px-5 py-3 text-xs text-[#aaa398]">{filtered.length} {filtered.length === 1 ? 'user' : 'users'}</p>
      </section>

      {draft && (
        <div className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-black/50 p-4">
          <form onSubmit={submit} className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#151515] p-6 text-[#f4f0e8] shadow-2xl">
            <h2 className="text-xl font-semibold text-[#f4f0e8]">{draft.id ? 'Edit user' : 'Add user'}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Full name
                <input required maxLength={100} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Email
                <input required type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Phone
                <input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Role
                <select required value={draft.roleId} onChange={(event) => setDraft({ ...draft, roleId: event.target.value })} className={moduleField}>
                  <option value="" disabled>Select role</option>
                  {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Department
                <input value={draft.department} onChange={(event) => setDraft({ ...draft, department: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398]">Shift
                <input value={draft.shift} onChange={(event) => setDraft({ ...draft, shift: event.target.value })} className={moduleField} />
              </label>
              <label className="grid gap-1.5 text-sm text-[#aaa398] sm:col-span-2">Status
                <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as Staff['status'] })} className={moduleField}>
                  <option value="active">Active</option><option value="invited">Invited</option><option value="deactivated">Deactivated</option>
                </select>
              </label>
            </div>
            {message && <p role="alert" className="mt-4 text-sm text-rose-300">{message}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDraft(null)} className={moduleGhostButton}>Cancel</button>
              <button type="submit" disabled={pending} className={moduleButton}>{pending ? 'Saving…' : 'Save user'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
