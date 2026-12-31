'use client';

import { useEffect, useId, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

/** Turns anything a guest might paste ("gs-7k2m9q", " GS7K2M9Q ") into the 6 characters after "GS-". */
export function cleanCode(raw: string, length = 6) {
  let s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.startsWith('GS') && s.length === length + 2) s = s.slice(2);
  return s.slice(0, length);
}

/** Six separate boxes after a fixed "GS-". Auto-advances, handles paste and backspace. */
export function CodeInput({
  value,
  onChange,
  length = 6,
  label,
  invalid,
  autoFocus,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  label: string;
  invalid?: boolean;
  autoFocus?: boolean;
}) {
  const labelId = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  // Mirrors the latest code synchronously so focus handlers never read a stale length before re-render.
  const valueRef = useRef(value);
  valueRef.current = value;

  const focusAt = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  useEffect(() => {
    if (autoFocus) focusAt(valueRef.current.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function commitValue(next: string) {
    valueRef.current = next;
    onChange(next);
  }

  function type(i: number, raw: string) {
    const ch = cleanCode(raw.slice(-1), 1);
    if (!ch) return;
    const current = valueRef.current;
    const at = Math.min(i, current.length); // never leave a gap
    commitValue((current.slice(0, at) + ch + current.slice(at + 1)).slice(0, length));
    focusAt(at + 1);
  }

  function onKey(i: number, e: KeyboardEvent<HTMLInputElement>) {
    const current = valueRef.current;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (current[i]) {
        commitValue(current.slice(0, i) + current.slice(i + 1));
      } else if (i > 0) {
        commitValue(current.slice(0, i - 1) + current.slice(i));
        focusAt(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(Math.min(i + 1, current.length));
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const text = cleanCode(e.clipboardData.getData('text'), length);
    commitValue(text);
    focusAt(text.length);
  }

  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} className="text-[13px] text-muted-foreground">
        {label}
      </span>
      <div className="mt-2 grid grid-cols-[auto_repeat(6,minmax(0,1fr))] items-center gap-1.5 sm:gap-2">
        <span aria-hidden className={cn(serif, 'pr-1 text-2xl text-[var(--grace-gold-light)] sm:text-3xl')}>
          GS-
        </span>
        {Array.from({ length }, (_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={value[i] ?? ''}
            onChange={(e) => type(i, e.target.value)}
            onKeyDown={(e) => onKey(i, e)}
            onPaste={onPaste}
            onFocus={(e) => {
              if (i > valueRef.current.length) focusAt(valueRef.current.length);
              else e.currentTarget.select();
            }}
            aria-label={`${label}, character ${i + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className={cn(
              serif,
              'h-14 w-full min-w-0 border bg-black/25 text-center text-2xl text-[#fffdf8] caret-[var(--grace-gold-light)] transition-colors duration-200 outline-none sm:h-16 sm:text-3xl',
              invalid ? 'border-destructive' : value[i] ? 'border-primary/70' : 'border-border',
              'focus:border-primary focus:bg-primary/10',
            )}
          />
        ))}
      </div>
    </div>
  );
}
