import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/admin/Sidebar';
import { AdminReveal } from '@/components/admin/AdminReveal';
import { ROOM_IMAGE } from '@/components/booking/booking-data';
import { AdminAuthError, requireAdmin } from '@/lib/admin/guard';

export async function ConsoleShell({ children }: { children: ReactNode }) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError && error.code === 'FORBIDDEN') {
      redirect('/admin/login?error=unauthorized');
    }
    redirect('/admin/login');
  }

  return (
    <div className="relative min-h-svh">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="admin-hero-image absolute inset-[-3%] bg-cover bg-[position:45%_center] opacity-[0.15] transition-opacity duration-500"
          style={{ backgroundImage: `url("${ROOM_IMAGE}")` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(10_9_7/78%),rgb(10_9_7/62%)),linear-gradient(0deg,#0a0907,rgb(10_9_7/25%)_55%,rgb(10_9_7/55%)]" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-svh max-w-[1500px] gap-5 p-4 pb-28 sm:p-6 md:pb-6">
        <Sidebar />
        <AdminReveal className="min-w-0 flex-1">
          <main className="space-y-5">{children}</main>
        </AdminReveal>
      </div>
    </div>
  );
}
