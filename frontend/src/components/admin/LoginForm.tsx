'use client';

import { useActionState, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Crown, Eye, EyeOff } from 'lucide-react';
import { signIn } from '@/app/admin/login/actions';
import { ROOM_IMAGE } from '@/components/booking/booking-data';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;
const gold = 'text-[#e4cc96]';
const chip =
  'rounded-3xl border border-white/15 bg-white/[0.07] p-5 shadow-[0_20px_60px_rgb(0_0_0/35%)] backdrop-blur-xl';
const input =
  'h-12 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 text-[15px] text-[#f4f0e8] placeholder:text-[#8a8378] outline-none transition focus:border-[#c6a15b] focus:bg-white/[0.07] focus:ring-4 focus:ring-[#c6a15b]/20';
const eyebrow = 'font-mono text-[10px] tracking-[0.16em] uppercase text-[#e4cc96]/80';

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full border border-[#c6a15b]/60 text-[#c6a15b]">
        <Crown className="size-[18px]" strokeWidth={1.5} aria-hidden />
      </span>
      <span>
        <span className={cn(serif, 'block text-lg tracking-[0.13em] text-[#fffdf8] uppercase')}>Grace Suites</span>
        <span className="block text-[10px] tracking-[0.16em] text-[#e4cc96] uppercase">Console</span>
      </span>
    </div>
  );
}

/** A glass card that rises in, then drifts gently. */
function Tile({ delay, className, children }: { delay: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease }}
      className={className}
    >
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 6 + delay * 2, repeat: Infinity, ease: 'easeInOut', delay }}
        className={cn(chip, 'h-full')}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState(signIn, initialError ? { error: initialError } : undefined);
  const [show, setShow] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <main className="grid min-h-svh bg-[#0a0907] text-[#f4f0e8] lg:grid-cols-[1.15fr_1fr]">
        {/* ---------- Left: the hotel and tonight at a glance ---------- */}
        <section className="relative isolate hidden overflow-hidden lg:block">
          <motion.div
            aria-hidden
            animate={{ scale: [1.04, 1.14] }}
            transition={{ duration: 28, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
            style={{ backgroundImage: `url("${ROOM_IMAGE}")` }}
            className="absolute inset-0 -z-20 bg-cover bg-[position:40%_center]"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(10_9_7/92%),rgb(10_9_7/45%)_55%,rgb(10_9_7/70%)),linear-gradient(90deg,transparent_60%,#0a0907)]"
          />

          <div className="flex h-full flex-col justify-between p-12 xl:p-16">
            <Brand />

            <div>
              <h2 className={cn(serif, 'max-w-[11ch] text-6xl leading-[1] font-normal tracking-tight text-[#fffdf8] xl:text-7xl')}>
                Tonight, <span className={gold}>at a glance.</span>
              </h2>
              <p className="mt-5 max-w-[40ch] text-[15px] leading-7 text-[#fffdf8]/75">
                Arrivals, rooms and requests for Grace Suites, in one place.
              </p>

              {/* TODO: placeholder numbers */}
              <div className="mt-10 grid max-w-xl grid-cols-2 gap-4">
                <Tile delay={0.3} className="col-span-2">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className={eyebrow}>Tonight</p>
                      <p className={cn(serif, 'mt-2 text-4xl text-[#fffdf8]')}>18 / 24 <span className="text-base text-[#fffdf8]/60">rooms</span></p>
                    </div>
                    <p className="text-sm text-[#fffdf8]/60">75% occupied</p>
                  </div>
                  <div className="mt-4 h-1.5 rounded-full bg-white/15">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.2, delay: 0.8, ease }}
                      style={{ width: '75%' }}
                      className="h-full origin-left rounded-full bg-[#c6a15b]"
                    />
                  </div>
                </Tile>

                <Tile delay={0.5}>
                  <p className={eyebrow}>Arrivals today</p>
                  <p className={cn(serif, 'mt-2 text-4xl text-[#fffdf8]')}>3</p>
                  <p className="mt-2 text-sm text-[#fffdf8]/60">Next: Clara Vance, 2:00 pm</p>
                </Tile>

                <Tile delay={0.7}>
                  <div className="flex items-start justify-between">
                    <p className={eyebrow}>Requests, 7 days</p>
                    <p className="text-xs text-[#e4cc96]">+12%</p>
                  </div>
                  <svg viewBox="0 0 120 44" className="mt-3 h-12 w-full" fill="none" aria-hidden>
                    <motion.polyline
                      points="0,36 18,30 36,33 54,20 72,24 90,12 120,6"
                      stroke="#c6a15b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.4, delay: 1, ease }}
                    />
                  </svg>
                </Tile>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Right: sign in ---------- */}
        <div className="relative flex flex-col">
          {/* Phones and tablets: a short photo banner instead of the left side */}
          <div className="relative h-40 overflow-hidden lg:hidden">
            <div aria-hidden style={{ backgroundImage: `url("${ROOM_IMAGE}")` }} className="absolute inset-0 bg-cover bg-center" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,#0a0907,rgb(10_9_7/55%))]" />
            <div className="relative flex h-full items-center px-6"><Brand /></div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 -z-0 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(198_161_91/16%),transparent_65%)]"
          />

          <div className="relative grid flex-1 place-items-center px-5 py-10 sm:px-10">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease }}
              className="w-full max-w-[440px]"
            >
              <SpotlightCard
                spotlightColor="rgba(198, 161, 91, 0.16)"
                className="rounded-[28px] border border-[#c6a15b]/35 bg-[#12100d]/80 p-8 shadow-[0_30px_90px_rgb(0_0_0/45%)] backdrop-blur-xl sm:p-10"
              >
                <h1 className={cn(serif, 'text-[38px] leading-tight font-normal tracking-tight text-[#fffdf8]')}>Welcome back</h1>
                <p className="mt-2 text-[15px] text-[#aaa398]">Sign in to the Grace Suites console.</p>

                <form action={action} className="mt-8 grid gap-5">
                  <div className="grid gap-2">
                    <label htmlFor="email" className={cn('text-sm', gold)}>Email</label>
                    <input id="email" name="email" type="email" required autoComplete="username" placeholder="you@gracesuites.com" className={input} />
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="password" className={cn('text-sm', gold)}>Password</label>
                    <div className="relative">
                      <input id="password" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" placeholder="Your password" className={cn(input, 'pr-12')} />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-label={show ? 'Hide password' : 'Show password'}
                        aria-pressed={show}
                        className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[#aaa398] transition hover:bg-white/10 hover:text-[#fffdf8] focus-visible:ring-2 focus-visible:ring-[#c6a15b] focus-visible:outline-none"
                      >
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-3 text-sm text-[#aaa398]">
                    <input type="checkbox" name="remember" className="size-4 accent-[#c6a15b]" />
                    Keep me signed in for 14 days
                  </label>

                  <p role="alert" className="min-h-5 text-sm text-[#ff8a75]">{state?.error}</p>

                  <button
                    type="submit"
                    disabled={pending}
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#c6a15b] px-8 text-[15px] font-medium text-[#080808] transition hover:bg-[#e4cc96] focus-visible:ring-4 focus-visible:ring-[#c6a15b]/40 focus-visible:outline-none disabled:opacity-70"
                  >
                    {pending ? 'Signing in' : 'Sign in'}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </button>
                </form>
              </SpotlightCard>

              <p className="mt-6 text-center text-sm text-[#8a8378]">
                Staff only. Need access? Ask the owner.{' '}
                <Link href="/" className="text-[#e4cc96] underline decoration-[#c6a15b]/40 underline-offset-[6px] hover:text-[#fffdf8]">
                  Back to website
                </Link>
              </p>
            </motion.div>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}
