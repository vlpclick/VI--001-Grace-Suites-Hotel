'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CANCEL_REASONS } from './policy';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;

export function CancelPanel({
  summary,
  busy,
  error,
  onKeep,
  onConfirm,
}: {
  summary: string;
  busy: boolean;
  error: string;
  onKeep: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.45, ease }}
      className="overflow-hidden"
    >
      <div className="mt-8 border border-destructive/45 bg-destructive/[0.06] p-6 sm:p-8">
        <h3 ref={heading} tabIndex={-1} className={cn(serif, 'text-3xl font-normal outline-none')}>
          Cancel this stay?
        </h3>
        <p className="mt-3 text-[15px] text-foreground">{summary}</p>
        <p className="mt-2 max-w-[54ch] text-sm leading-6 text-muted-foreground">
          This cannot be undone. To stay with us after cancelling you will need to make a new request, and your suite
          may no longer be available. {/* TODO: add your refund and fee policy */}
        </p>

        <div className="mt-6 grid max-w-sm gap-1">
          <Label htmlFor="cancel-reason" className="text-[13px] font-normal text-muted-foreground">
            Reason <span className="text-muted-foreground/60">(optional)</span>
          </Label>
          <select
            id="cancel-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-11 w-full cursor-pointer rounded-none border-0 border-b border-border bg-transparent px-0 text-[15px] text-foreground outline-none focus-visible:border-primary"
          >
            <option value="" className="bg-[#120e0b]">Prefer not to say</option>
            {CANCEL_REASONS.map((r) => (
              <option key={r} value={r} className="bg-[#120e0b]">{r}</option>
            ))}
          </select>
        </div>

        <p role="alert" className="mt-4 min-h-5 text-sm text-destructive">
          {error}
        </p>

        <div className="mt-4 flex flex-wrap gap-4">
          <Button
            type="button"
            onClick={onKeep}
            disabled={busy}
            className="h-12 rounded-none border border-primary bg-primary px-8 text-[11px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)] disabled:opacity-60"
          >
            Keep my stay
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onConfirm(reason)}
            disabled={busy}
            className="h-12 rounded-none border-destructive bg-transparent px-8 text-[11px] tracking-[0.16em] text-destructive uppercase hover:bg-destructive hover:text-white disabled:opacity-60"
          >
            {busy ? 'Cancelling' : 'Yes, cancel it'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
