import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/admin/Sidebar';
import { AdminReveal } from '@/components/admin/AdminReveal';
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
      {/* Blurred ambient luxury hotel lobby backdrop matching dark champagne glass aesthetic */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 [[data-ambient=dim]_&]:opacity-35"
      >
        <div
          className="absolute inset-0 scale-105 bg-cover bg-[position:60%_top] opacity-[0.34] blur-[6px]"
          style={{ backgroundImage: 'url("/images/gallery/room9.jpg")' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_75%_0%,rgb(208_173_108/18%),transparent_65%),linear-gradient(180deg,rgb(16_13_10/52%)_0%,rgb(12_10_8/84%)_48%,#0a0907_100%)]" />
      </div>

      <div className="relative z-10 flex min-h-svh">
        <Sidebar />
        <AdminReveal className="min-w-0 flex-1">
          <main className="mx-auto max-w-[1260px] space-y-5 px-4 pb-24 pt-4 sm:px-7 sm:pt-6 lg:px-8 lg:pb-8">
            {children}
          </main>
        </AdminReveal>
      </div>
    </div>
  );
}
