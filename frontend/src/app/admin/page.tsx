import { Bell, CalendarDays, Download, Search } from 'lucide-react';
import { Sidebar } from '@/components/admin/Sidebar';
import { FunnelCard } from '@/components/admin/FunnelCard';
import { LeakCard } from '@/components/admin/LeakCard';
import { RetentionCard } from '@/components/admin/RetentionCard';
import { AdminReveal } from '@/components/admin/AdminReveal';
import { glass } from '@/components/admin/glass';
import { ROOM_IMAGE } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

const tabs = ['Overview', 'Funnels', 'Reservations', 'Reports'];

export default function AdminPage() {
  return (
    <div className="relative min-h-svh">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="admin-hero-image absolute inset-[-3%] bg-cover bg-center opacity-[0.4]"
          style={{ backgroundImage: `url("${ROOM_IMAGE}")` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(8_8_8/72%),rgb(8_8_8/48%)_55%,rgb(8_8_8/60%)),linear-gradient(0deg,rgb(8_8_8/80%),rgb(8_8_8/28%)_55%,rgb(8_8_8/58%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-svh max-w-[1500px] gap-5 p-4 sm:p-6">
        <Sidebar />

        <main className="min-w-0 flex-1 space-y-5">
          <AdminReveal>
            <section aria-labelledby="admin-welcome-title" className="flex min-h-[190px] flex-col justify-end px-3 py-5 sm:px-6 sm:py-7">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#e4cc96] uppercase">Grace Suites · Kanpur</p>
              <h1 id="admin-welcome-title" className="mt-3 max-w-[18ch] font-heading text-4xl leading-tight tracking-tight text-[#fffdf8] sm:text-5xl">
                Welcome to your dashboard
              </h1>
              <p className="mt-2 text-sm text-[#f4f0e8]/75">Your hotel, at a glance.</p>
            </section>
          </AdminReveal>

          <AdminReveal>
            <header className="flex flex-wrap items-center justify-between gap-3">
              <nav aria-label="Sections" className={cn(glass, 'flex gap-1 rounded-full p-1.5')}>
                {tabs.map((t) => (
                  <a
                    key={t}
                    href="#"
                    aria-current={t === 'Funnels' ? 'page' : undefined}
                    className={cn(
                      'rounded-full px-4 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none',
                      t === 'Funnels' ? 'bg-[#c6a15b] text-[#080808]' : 'text-[#aaa398] hover:bg-white/5 hover:text-[#f4f0e8]',
                    )}
                  >
                    {t}
                  </a>
                ))}
              </nav>

              <div className="flex flex-wrap items-center gap-3">
                <span className={cn(glass, 'inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm text-[#e4cc96]')}>
                  <CalendarDays className="size-4" aria-hidden /> 1 to 13 Dec 2026
                </span>
                <label className={cn(glass, 'hidden h-11 items-center gap-2 rounded-full px-4 text-sm lg:flex')}>
                  <Search className="size-4 text-[#aaa398]" aria-hidden />
                  <span className="sr-only">Search</span>
                  <input placeholder="Search reservations" className="w-44 bg-transparent text-[#f4f0e8] outline-none placeholder:text-[#777168]" />
                </label>
                <button aria-label="Notifications" className={cn(glass, 'relative grid size-11 place-items-center rounded-full text-[#e4cc96] transition-colors hover:border-[#c6a15b]/45 hover:bg-[#c6a15b]/10')}>
                  <Bell className="size-4" />
                  <span className="absolute top-3 right-3 size-2 rounded-full bg-[#c6a15b]" />
                </button>
                <button className="inline-flex h-11 items-center gap-2 rounded-full bg-[#c6a15b] px-5 text-sm font-medium text-[#080808] shadow-[0_10px_30px_rgb(198_161_91/12%)] transition-colors hover:bg-[#e4cc96]">
                  <Download className="size-4" aria-hidden /> Export report
                </button>
              </div>
            </header>
          </AdminReveal>

          <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
            <AdminReveal delay={0.08}><FunnelCard /></AdminReveal>
            <AdminReveal delay={0.16}><LeakCard /></AdminReveal>
          </div>
          <AdminReveal delay={0.24}><RetentionCard /></AdminReveal>
        </main>
      </div>
    </div>
  );
}
