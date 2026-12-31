'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  MessageSquare,
  Moon,
  Sun,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { serif } from './ui';

interface DashboardTopbarProps {
  dateLabel: string;
  occupied: number;
  units: number;
  arrivalsCount: number;
  newLeads: number;
  pending: number;
}

export function DashboardTopbar({
  dateLabel,
  occupied,
  units,
  arrivalsCount,
  newLeads,
  pending,
}: DashboardTopbarProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);

  const alertCount = newLeads + pending;

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setDateOpen(false);
        setBellOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDateOpen(false);
        setBellOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const toggleAmbient = () => {
    setDimmed((prev) => {
      const next = !prev;
      const root = document.querySelector('[data-admin-console]');
      if (root) {
        if (next) root.setAttribute('data-ambient', 'dim');
        else root.removeAttribute('data-ambient');
      }
      return next;
    });
  };

  return (
    <header className="flex flex-wrap items-start justify-between gap-4 px-1 pb-1 pt-2 sm:items-center">
      <div>
        <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e4cc96]/80">
          <span aria-hidden className="inline-block h-px w-4 bg-[#c6a15b]" />
          Welcome back
        </p>
        <h1
          className={cn(
            serif,
            'mt-1.5 text-3xl font-normal tracking-tight text-[#fffdf8] sm:text-[42px] sm:leading-[1.08]',
          )}
        >
          Welcome to <span className="text-[#e8ce95]">your dashboard</span>
        </h1>
        <p className="mt-1.5 text-sm text-[#b8b0a3]">Your hotel, at a glance.</p>
      </div>

      <div ref={controlsRef} className="relative flex items-center gap-2.5">
        {/* Date snapshot pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDateOpen((v) => !v);
              setBellOpen(false);
            }}
            aria-expanded={dateOpen}
            className="inline-flex h-10 items-center gap-2.5 rounded-full border border-white/12 bg-[#161310]/80 px-4 text-xs font-medium text-[#f4f0e8] shadow-[0_8px_24px_rgb(0_0_0/28%)] backdrop-blur-md transition duration-200 hover:border-[#c6a15b]/45 hover:bg-[#1e1a15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a15b]"
          >
            <Calendar className="size-3.5 text-[#e4cc96]" aria-hidden />
            <span className="whitespace-nowrap">{dateLabel}</span>
            <ChevronDown
              className={cn(
                'size-3.5 text-[#b8b0a3] transition-transform duration-200',
                dateOpen && 'rotate-180',
              )}
              aria-hidden
            />
          </button>

          <AnimatePresence>
            {dateOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-[#c6a15b]/25 bg-[#15120f]/95 p-4 shadow-[0_20px_50px_rgb(0_0_0/55%)] backdrop-blur-xl"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6a15b]">
                  Today’s snapshot
                </p>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#aaa398]">Occupied rooms</dt>
                    <dd className="font-medium tabular-nums text-[#fffdf8]">
                      {occupied} / {units}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#aaa398]">Arrivals due</dt>
                    <dd className="font-medium tabular-nums text-[#fffdf8]">{arrivalsCount}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#aaa398]">Awaiting reply</dt>
                    <dd className="font-medium tabular-nums text-[#e4cc96]">{newLeads}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#aaa398]">To confirm</dt>
                    <dd className="font-medium tabular-nums text-[#e4cc96]">{pending}</dd>
                  </div>
                </dl>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setBellOpen((v) => !v);
              setDateOpen(false);
            }}
            aria-label={`Notifications${alertCount ? `, ${alertCount} pending` : ''}`}
            aria-expanded={bellOpen}
            className="group relative grid size-10 place-items-center rounded-full border border-white/12 bg-[#161310]/80 text-[#f4f0e8] shadow-[0_8px_24px_rgb(0_0_0/28%)] backdrop-blur-md transition duration-200 hover:border-[#c6a15b]/45 hover:bg-[#1e1a15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a15b]"
          >
            <Bell
              className="size-4 transition-transform duration-200 group-hover:rotate-12"
              aria-hidden
            />
            {alertCount > 0 && (
              <span
                aria-hidden
                className="absolute right-2 top-2 flex size-2 items-center justify-center"
              >
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#e86d57] opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-[#e86d57]" />
              </span>
            )}
          </button>

          <AnimatePresence>
            {bellOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[#c6a15b]/25 bg-[#15120f]/95 p-3 shadow-[0_20px_50px_rgb(0_0_0/55%)] backdrop-blur-xl"
              >
                <p className="px-2 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6a15b]">
                  Action needed
                </p>
                <div className="space-y-1.5">
                  <Link
                    href="/admin/leads"
                    onClick={() => setBellOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-white/[0.06]"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#c6a15b]/15 text-[#e4cc96]">
                      <MessageSquare className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-[#fffdf8]">
                        {newLeads} new {newLeads === 1 ? 'lead' : 'leads'}
                      </span>
                      <span className="block text-[11px] text-[#aaa398]">
                        {newLeads ? 'Waiting for a reply' : 'All caught up'}
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-[#c6a15b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </Link>
                  <Link
                    href="/admin/reservations"
                    onClick={() => setBellOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-white/[0.06]"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#c6a15b]/15 text-[#e4cc96]">
                      <Clock className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-[#fffdf8]">
                        {pending} {pending === 1 ? 'request' : 'requests'} to confirm
                      </span>
                      <span className="block text-[11px] text-[#aaa398]">
                        Reservations awaiting you
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-[#c6a15b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Ambient contrast toggle */}
        <button
          type="button"
          onClick={toggleAmbient}
          aria-label={dimmed ? 'Brighten backdrop' : 'Dim backdrop'}
          aria-pressed={dimmed}
          className="group grid size-10 place-items-center rounded-full border border-white/12 bg-[#161310]/80 text-[#f4f0e8] shadow-[0_8px_24px_rgb(0_0_0/28%)] backdrop-blur-md transition duration-200 hover:border-[#c6a15b]/45 hover:bg-[#1e1a15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a15b]"
        >
          <motion.span
            key={dimmed ? 'sun' : 'moon'}
            initial={{ rotate: -45, opacity: 0, scale: 0.8 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.22 }}
          >
            {dimmed ? (
              <Sun className="size-4 text-[#e4cc96]" aria-hidden />
            ) : (
              <Moon className="size-4" aria-hidden />
            )}
          </motion.span>
        </button>
      </div>
    </header>
  );
}
