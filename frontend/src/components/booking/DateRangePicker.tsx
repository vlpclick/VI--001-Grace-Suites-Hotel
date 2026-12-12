'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* Custom check-in / check-out calendar. No dependencies.                      */
/* Dates are plain 'YYYY-MM-DD' strings, so time zones can never shift a day.  */
/* -------------------------------------------------------------------------- */

const WEEK_START = 0; // 0 = Sunday, 1 = Monday
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const ease = [0.22, 1, 0.36, 1] as const;
const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0-based
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m: m - 1, d };
};
const utc = (s: string) => {
  const { y, m, d } = parse(s);
  return new Date(Date.UTC(y, m, d));
};
const fromUtc = (dt: Date) => iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());

const addDays = (s: string, n: number) => {
  const dt = utc(s);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromUtc(dt);
};
const addMonths = (s: string, n: number) => {
  const { y, m, d } = parse(s);
  const first = new Date(Date.UTC(y, m + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return iso(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last));
};
const firstOfMonth = (s: string) => `${s.slice(0, 7)}-01`;
const weekday = (s: string) => utc(s).getUTCDay();
const localToday = () => {
  const n = new Date();
  return iso(n.getFullYear(), n.getMonth(), n.getDate());
};
const nightsBetween = (a: string, b: string) =>
  a && b ? Math.max(0, Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000)) : 0;

const fmtShort = (s: string) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(utc(s));
const fmtLong = (s: string) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(s));
const fmtMonth = (s: string) =>
  new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(s));

/** Always 6 rows of 7, so the panel never changes height between months. */
function buildMonth(first: string): (string | null)[][] {
  const { y, m } = parse(first);
  const lead = (weekday(first) - WEEK_START + 7) % 7;
  const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: dim }, (_, i) => iso(y, m, i + 1)),
  ];
  while (cells.length < 42) cells.push(null);
  return Array.from({ length: 6 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}

/* -------------------------------------------------------------------------- */

type Props = {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  /** Earliest selectable date. Defaults to today. */
  minDate?: string;
  /** Shown under the fields, e.g. "Please choose your dates." */
  error?: string;
};

export function DateRangePicker({ checkIn, checkOut, onChange, minDate, error }: Props) {
  const id = useId();
  const browserToday = useMemo(localToday, []);
  const today = minDate ?? browserToday;
  const min = today;

  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(firstOfMonth(checkIn || min));
  const [focusDate, setFocusDate] = useState(checkIn || min);
  const [hover, setHover] = useState('');
  const [dir, setDir] = useState(1);

  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const inBtn = useRef<HTMLButtonElement>(null);
  const outBtn = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const picking: 'in' | 'out' = checkIn && !checkOut ? 'out' : 'in';
  const nights = nightsBetween(checkIn, checkOut);
  const weeks = useMemo(() => buildMonth(viewMonth), [viewMonth]);
  const prevDisabled = firstOfMonth(addMonths(viewMonth, -1)) < firstOfMonth(min);

  // Move real focus onto the focused day (keyboard users and first open)
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [open, focusDate, viewMonth]);

  function show(month: string) {
    setDir(month > viewMonth ? 1 : -1);
    setViewMonth(month);
  }

  function openPanel() {
    const start = checkIn || min;
    setFocusDate(start);
    setViewMonth(firstOfMonth(start));
    setHover('');
    setOpen(true);
  }

  function closePanel(returnFocus = true) {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setHover('');
    if (returnFocus) (checkOut ? outBtn : picking === 'out' ? outBtn : inBtn).current?.focus();
  }

  function pick(d: string) {
    if (d < min) return;
    setFocusDate(d);
    if (!checkIn || checkOut || d <= checkIn) {
      onChange(d, ''); // start a new range
    } else {
      onChange(checkIn, d);
      closeTimer.current = setTimeout(() => closePanel(), 320); // let the range settle visually
    }
  }

  function onGridKey(e: KeyboardEvent<HTMLDivElement>) {
    const lead = (weekday(focusDate) - WEEK_START + 7) % 7;
    const moves: Record<string, string> = {
      ArrowLeft: addDays(focusDate, -1),
      ArrowRight: addDays(focusDate, 1),
      ArrowUp: addDays(focusDate, -7),
      ArrowDown: addDays(focusDate, 7),
      Home: addDays(focusDate, -lead),
      End: addDays(focusDate, 6 - lead),
      PageUp: addMonths(focusDate, e.shiftKey ? -12 : -1),
      PageDown: addMonths(focusDate, e.shiftKey ? 12 : 1),
    };
    const next = moves[e.key];
    if (!next) return;
    e.preventDefault();
    const target = next < min ? min : next;
    setFocusDate(target);
    if (firstOfMonth(target) !== viewMonth) show(firstOfMonth(target));
  }

  // Which day can be reached with Tab (roving tabindex)
  const tabDate =
    firstOfMonth(focusDate) === viewMonth ? focusDate : viewMonth < min ? min : viewMonth;

  const rangeEnd = checkOut || (checkIn && hover && hover > checkIn ? hover : '');

  const trigger = (which: 'in' | 'out') => {
    const value = which === 'in' ? checkIn : checkOut;
    const active = open && picking === which;
    return (
      <div className="grid gap-1">
        <span className="text-[13px] font-normal text-muted-foreground">{which === 'in' ? 'Check-in' : 'Check-out'}</span>
        <button
          ref={which === 'in' ? inBtn : outBtn}
          type="button"
          onClick={() => (open ? closePanel(false) : openPanel())}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          aria-invalid={!!error && !value}
          aria-label={`${which === 'in' ? 'Check-in' : 'Check-out'} date, ${value ? fmtLong(value) : 'not selected'}. Open calendar`}
          className={cn(
            'flex h-11 w-full items-center justify-between border-0 border-b bg-transparent px-0 text-left text-[15px] transition-colors duration-200 outline-none',
            active ? 'border-primary' : 'border-border hover:border-muted-foreground',
            'focus-visible:border-primary',
            error && !value && 'border-destructive',
            value ? 'text-foreground' : 'text-muted-foreground/60',
          )}
        >
          <span>{value ? fmtShort(value) : 'Select a date'}</span>
          <svg aria-hidden viewBox="0 0 20 20" className="size-4 text-primary" fill="none" stroke="currentColor" strokeWidth="1.3">
            <rect x="3" y="4.5" width="14" height="12" />
            <path d="M3 8.5h14M7 3v3M13 3v3" />
          </svg>
        </button>
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={root}
        className="relative sm:col-span-2"
        onBlur={(e) => {
          // Close when focus moves outside the whole picker
          if (open && !root.current?.contains(e.relatedTarget as Node | null)) closePanel(false);
        }}
      >
        <input type="hidden" name="checkIn" value={checkIn} />
        <input type="hidden" name="checkOut" value={checkOut} />

        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {trigger('in')}
          {trigger('out')}
        </div>

        {error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <AnimatePresence>
          {open && (
            <motion.div
              ref={panel}
              id={`${id}-panel`}
              role="dialog"
              aria-label="Choose your dates"
              tabIndex={-1}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  closePanel();
                }
              }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease }}
              className="absolute top-full right-0 left-0 z-30 mt-3 border border-primary/55 bg-[#17120d] p-5 shadow-[0_24px_60px_rgb(0_0_0/55%)] outline-none sm:p-7"
            >
              {/* Month header */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={prevDisabled}
                  onClick={() => show(addMonths(viewMonth, -1))}
                  className="grid size-10 place-items-center text-foreground transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--grace-gold-light)] disabled:pointer-events-none disabled:opacity-25"
                >
                  <ChevronLeft className="size-5" strokeWidth={1.4} />
                </button>
                <p aria-live="polite" className={cn(serif, 'text-2xl text-[#fffdf8]')}>
                  {fmtMonth(viewMonth)}
                </p>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => show(addMonths(viewMonth, 1))}
                  className="grid size-10 place-items-center text-foreground transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--grace-gold-light)]"
                >
                  <ChevronRight className="size-5" strokeWidth={1.4} />
                </button>
              </div>

              {/* Weekday names */}
              <div aria-hidden className="mt-5 grid grid-cols-7 border-b border-border pb-2 text-center text-xs text-muted-foreground">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i}>{DOW[(i + WEEK_START) % 7]}</span>
                ))}
              </div>

              {/* Days */}
              <div className="relative mt-2 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div
                    key={viewMonth}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir * -28 }}
                    transition={{ duration: 0.3, ease }}
                    role="grid"
                    aria-label={fmtMonth(viewMonth)}
                    onKeyDown={onGridKey}
                    onMouseLeave={() => setHover('')}
                  >
                    {weeks.map((week, wi) => (
                      <div role="row" key={wi} className="grid grid-cols-7">
                        {week.map((d, di) => {
                          if (!d) return <div role="gridcell" key={di} className="h-11" />;
                          const disabled = d < min;
                          const isStart = d === checkIn;
                          const isEnd = !!checkOut && d === checkOut;
                          const isPreviewEnd = !checkOut && !!rangeEnd && d === rangeEnd;
                          const inRange = !!checkIn && !!rangeEnd && d > checkIn && d < rangeEnd;
                          const selected = isStart || isEnd;
                          const band = inRange
                            ? 'inset-x-0'
                            : isStart && rangeEnd
                              ? 'left-1/2 right-0'
                              : (isEnd || isPreviewEnd) && checkIn
                                ? 'left-0 right-1/2'
                                : '';
                          return (
                            <div role="gridcell" key={d} aria-selected={selected || undefined} className="relative h-11">
                              {band && <span aria-hidden className={cn('absolute inset-y-1 bg-primary/18', band)} />}
                              <button
                                type="button"
                                data-date={d}
                                tabIndex={d === tabDate ? 0 : -1}
                                disabled={disabled}
                                aria-label={fmtLong(d) + (isStart ? ', check-in' : isEnd ? ', check-out' : '')}
                                aria-current={d === today ? 'date' : undefined}
                                onClick={() => pick(d)}
                                onMouseEnter={() => picking === 'out' && !disabled && setHover(d)}
                                className={cn(
                                  'relative mx-auto grid h-11 w-full max-w-11 place-items-center text-[15px] transition-colors duration-150 outline-none',
                                  selected
                                    ? 'bg-primary font-medium text-primary-foreground'
                                    : disabled
                                      ? 'text-muted-foreground/35'
                                      : 'text-foreground hover:bg-primary/25 hover:text-[#fffdf8]',
                                  isPreviewEnd && 'border border-primary',
                                  'focus-visible:ring-1 focus-visible:ring-[var(--grace-gold-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17120d]',
                                )}
                              >
                                {parse(d).d}
                                {d === today && (
                                  <span
                                    aria-hidden
                                    className={cn('absolute bottom-1.5 size-1 rounded-full', selected ? 'bg-primary-foreground' : 'bg-primary')}
                                  />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Summary + actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                <p aria-live="polite" className="text-sm text-muted-foreground">
                  {nights > 0 ? (
                    <span className={cn(serif, 'text-xl text-[var(--grace-gold-light)]')}>
                      {nights} {nights === 1 ? 'night' : 'nights'}
                    </span>
                  ) : picking === 'out' ? (
                    'Now choose your check-out date.'
                  ) : (
                    'Choose your check-in date.'
                  )}
                </p>
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => {
                      onChange('', '');
                      setHover('');
                    }}
                    className="text-sm text-muted-foreground underline decoration-border underline-offset-[6px] transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => closePanel()}
                    className="h-10 border border-primary bg-primary px-6 text-[11px] tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
