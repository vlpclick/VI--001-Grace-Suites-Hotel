import { Sidebar } from '@/components/admin/Sidebar';
import { card } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

export default function AdminLoading() {
  return (
    <div className="relative min-h-svh">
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
        <main
          aria-busy="true"
          aria-label="Loading console page"
          className="mx-auto w-full max-w-[1260px] flex-1 space-y-5 px-4 pb-24 pt-4 sm:px-7 sm:pt-6 lg:px-8 lg:pb-8"
        >
          {/* Header skeleton */}
          <div className="px-1 pb-1 pt-2">
            <div className="h-3 w-36 animate-pulse rounded-full bg-[#e4cc96]/20" />
            <div className="mt-3 h-10 w-64 animate-pulse rounded-xl bg-white/[0.08] sm:w-80" />
            <div className="mt-2.5 h-4 w-56 animate-pulse rounded-full bg-white/[0.05]" />
          </div>

          {/* KPI skeleton row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className={cn(card, 'h-[116px] animate-pulse p-5')}>
                <div className="flex items-start gap-3.5">
                  <div className="size-10 shrink-0 rounded-full bg-[#c6a15b]/15" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-3 w-24 rounded-full bg-white/[0.08]" />
                    <div className="h-7 w-16 rounded-lg bg-white/[0.1]" />
                    <div className="h-3 w-28 rounded-full bg-white/[0.05]" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Main glass content skeleton */}
          <div className={cn(card, 'p-5 sm:p-7')}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <div className="h-9 w-20 animate-pulse rounded-full bg-[#c6a15b]/20" />
                <div className="h-9 w-24 animate-pulse rounded-full bg-white/[0.06]" />
                <div className="h-9 w-24 animate-pulse rounded-full bg-white/[0.06]" />
              </div>
              <div className="h-11 w-full animate-pulse rounded-xl bg-black/30 sm:w-72" />
            </div>

            <div className="mt-6 space-y-3">
              {Array.from({ length: 5 }, (_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center gap-4 rounded-xl bg-white/[0.03] px-4 py-4"
                >
                  <div className="size-10 shrink-0 rounded-full bg-[#c6a15b]/15" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-44 rounded-full bg-white/[0.08]" />
                    <div className="h-3 w-64 max-w-full rounded-full bg-white/[0.05]" />
                  </div>
                  <div className="h-6 w-20 rounded-full bg-white/[0.07]" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
