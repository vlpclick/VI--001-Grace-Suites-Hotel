'use client';

import { useRef, useState, type FormEvent } from 'react';
import dynamic from 'next/dynamic';
import { motion, useAnimationControls, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { lookupReservation } from './actions';
import type { PublicReservation } from './types';
import { ROOM_IMAGE } from '@/components/booking/booking-data';
import { CodeInput, cleanCode } from './CodeInput';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;
const lines = ['Welcome', 'back.'];

const KeyCard3D = dynamic(() => import('./KeyCard3D').then((mod) => mod.KeyCard3D), {
  ssr: false,
  loading: () => <div className="h-48 w-full max-w-[320px]" />,
});

export function LookupStage({
  initialReference,
  onFound,
}: {
  initialReference: string;
  onFound: (r: PublicReservation, creds: { reference: string; email: string }) => void;
}) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const shake = useAnimationControls();

  const [code, setCode] = useState(cleanCode(initialReference));
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function fail(message: string) {
    setError(message);
    if (!reduce) shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (code.length < 6) return fail('Please enter all six characters of your reference.');
    setBusy(true);
    setError('');
    try {
      const reference = `GS-${code}`;
      const res = await lookupReservation({ reference, email });
      if (res.ok) onFound(res.data, { reference, email });
      else fail(res.error);
    } catch {
      fail('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      ref={section}
      className="relative isolate flex min-h-[calc(100svh-88px)] items-center overflow-hidden px-[6vw] py-16"
    >
      <motion.div
        aria-hidden
        style={{ y: reduce ? 0 : y, backgroundImage: `url("${ROOM_IMAGE}")` }}
        className="absolute inset-x-0 -top-[10%] -bottom-[10%] -z-20 bg-cover bg-[position:45%_center]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(8_8_8/80%),rgb(8_8_8/45%)_55%,rgb(8_8_8/70%)),linear-gradient(0deg,var(--background),transparent_30%)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-5 -z-10 border border-[rgb(240_212_138/30%)]" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="Grace Suites · Guest Portal" />
          </p>
          <h1
            className={cn(
              serif,
              'text-[clamp(52px,8.5vw,112px)] leading-[0.98] font-normal tracking-tight text-[#fffdf8]',
            )}
          >
            {lines.map((t, i) => (
              <span key={t} className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className={cn('block', i === 1 && 'text-[var(--grace-gold-light)]')}
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.95, delay: 0.1 + i * 0.12, ease }}
                >
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[40ch] text-[15px] leading-7 text-[#fffdf8]/80">
            Enter the reference from your confirmation email to see your stay.
          </p>
          <ul className="mt-8 grid gap-3 text-sm text-[#fffdf8]/75">
            {['See your dates and countdown', 'Add your stay to your calendar', 'Cancel if your plans change'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span aria-hidden className="h-px w-6 bg-primary" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <KeyCard3D />
          </div>
        </div>

        <motion.div animate={shake}>
          <SpotlightCard
            spotlightColor="rgba(198, 161, 91, 0.16)"
            className="border border-[rgb(240_212_138/67%)] bg-[linear-gradient(145deg,rgb(31_28_25/72%),rgb(23_20_17/58%))] shadow-[0_24px_90px_rgb(0_0_0/35%)] backdrop-blur-md"
          >
            <motion.form
              onSubmit={submit}
              noValidate
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35, ease }}
              className="p-7 sm:p-10"
            >
            <h2 className={cn(serif, 'text-3xl font-normal tracking-tight')}>Find your reservation</h2>

            <div className="mt-8">
              <CodeInput
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (error) setError('');
                }}
                label="Reservation reference"
                invalid={!!error}
                autoFocus
              />
              <p className="mt-2 text-xs text-muted-foreground">Find it in your confirmation email. You can paste it too.</p>
            </div>

            <div className="mt-7 grid gap-1">
              <Label htmlFor="lookup-email" className="text-[13px] font-normal text-muted-foreground">
                Email used to book
              </Label>
              <Input
                id="lookup-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="clara@example.com"
                className="h-11 rounded-none border-0 border-b border-border bg-transparent px-0 text-[15px] shadow-none placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-0 dark:bg-transparent"
              />
            </div>

            <p role="alert" className="mt-4 min-h-5 text-sm text-destructive">
              {error}
            </p>

            <Button
              type="submit"
              disabled={busy}
              className="group mt-3 h-12 w-full rounded-none border border-primary bg-primary text-[11px] tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-[var(--grace-gold-light)] disabled:opacity-70"
            >
              {busy ? 'Looking' : 'Find my reservation'}
              <ArrowRight className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Button>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                Cannot find your reference?{' '}
                <Link href="/contact" className="text-primary underline underline-offset-4">
                  Contact us
                </Link>
              </p>
            </motion.form>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
