'use client';

import { useState, type FormEvent } from 'react';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TOPICS, serif } from './contact-data';
import { cn } from '@/lib/utils';

export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
};

const field =
  'h-11 w-full rounded-none border-0 border-b border-border bg-transparent px-0 text-[15px] text-foreground shadow-none ' +
  'placeholder:text-muted-foreground/60 transition-colors duration-200 ' +
  'focus-visible:border-primary focus-visible:ring-0 focus-visible:outline-none dark:bg-transparent';
const labelCls = 'text-[13px] font-normal text-muted-foreground';

export function ContactForm({
  onSubmit,
}: {
  /** Send the message to your API / server action. Throw to show an error. */
  onSubmit?: (data: ContactMessage) => Promise<void> | void;
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [firstName, setFirstName] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    // Honeypot: real people never fill this hidden field
    if (fd.get('company')) return;
    const data = Object.fromEntries(fd.entries()) as unknown as ContactMessage;

    setStatus('sending');
    try {
      await onSubmit?.(data);
      setFirstName(String(data.name).split(' ')[0]);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(198, 161, 91, 0.16)"
      className="border border-primary/45 bg-[#120e0b] p-8 md:p-12"
    >
      {status === 'sent' ? (
        <div role="status" className="grid gap-5 py-8">
          <h2 className={cn(serif, 'text-4xl font-normal text-[var(--grace-gold-light)]')}>Message sent</h2>
          <p className="max-w-[40ch] text-[15px] leading-7 text-muted-foreground">
            Thank you, {firstName}. We will reply to the email you gave us.
          </p>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setStatus('idle')}
            className="w-fit rounded-none px-0 text-primary hover:bg-transparent hover:text-[var(--grace-gold-light)]"
          >
            Send another message
          </Button>
        </div>
      ) : (
        <>
          <h2 className={cn(serif, 'text-3xl font-normal tracking-tight md:text-4xl')}>Send us a message</h2>
          <form onSubmit={handleSubmit} className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor="name" className={labelCls}>Full name</Label>
              <Input id="name" name="name" autoComplete="name" required placeholder="Clara Vance" className={field} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="email" className={labelCls}>Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required placeholder="clara@example.com" className={field} />
            </div>

            <div className="grid gap-1">
              <Label htmlFor="phone" className={labelCls}>
                Phone <span className="text-muted-foreground/60">(optional)</span>
              </Label>
              <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" className={field} />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="topic" className={labelCls}>What is it about?</Label>
              <select id="topic" name="topic" required defaultValue="" className={cn(field, 'cursor-pointer')}>
                <option value="" disabled className="bg-[#120e0b]">Select a topic</option>
                {TOPICS.map((t) => (
                  <option key={t} value={t} className="bg-[#120e0b]">{t}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-1 sm:col-span-2">
              <Label htmlFor="message" className={labelCls}>Message</Label>
              <Textarea
                id="message"
                name="message"
                required
                rows={4}
                placeholder="How can we help?"
                className={cn(field, 'h-auto min-h-[110px] resize-none py-2 dark:bg-transparent')}
              />
            </div>

            {/* Honeypot field, hidden from people and screen readers */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="grid gap-4 sm:col-span-2">
              {status === 'error' && (
                <p role="alert" className="text-sm text-destructive">
                  We could not send your message. Check your connection and try again.
                </p>
              )}
              <Button
                type="submit"
                disabled={status === 'sending'}
                className="h-12 w-full rounded-none border border-primary bg-primary text-[11px] tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-[var(--grace-gold-light)] focus-visible:ring-2 focus-visible:ring-[var(--grace-gold-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120e0b] disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending' : 'Send message'}
              </Button>
            </div>
          </form>
        </>
      )}
    </SpotlightCard>
  );
}
