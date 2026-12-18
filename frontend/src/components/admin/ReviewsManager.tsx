'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquareText, Search, Star, Sparkles } from 'lucide-react';
import { saveAdminReview } from '@/app/admin/actions';
import type { Review } from '@/lib/admin/more-store';
import { ghostBtn, goldBtn, moduleCard, moduleField, moduleMuted, serif } from './ui';
import { cn } from '@/lib/utils';

const statusClass: Record<Review['status'], string> = {
  new: 'border-amber-300/30 bg-amber-400/10 text-amber-300',
  replied: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-300',
  flagged: 'border-rose-300/30 bg-rose-400/10 text-rose-300',
};
const reviewDate = (value: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));

export function ReviewsManager({ initial }: { initial: Review[] }) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initial);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const filtered = useMemo(
    () => reviews.filter((review) => `${review.guest} ${review.source} ${review.text}`.toLowerCase().includes(query.trim().toLowerCase())),
    [query, reviews],
  );

  function save(review: Review, patch: { reply: string; featured: boolean; status: Review['status'] }) {
    setMessage('');
    startTransition(async () => {
      const result = await saveAdminReview({ id: review.id, ...patch });
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setReviews((current) => current.map((item) => item.id === review.id ? { ...item, reply: patch.reply.trim() || undefined, featured: patch.featured, status: patch.status } : item));
      setEditing(null);
      router.refresh();
    });
  }

  return (
    <>
      <section className={cn(moduleCard, 'flex flex-wrap items-center justify-between gap-3 p-5 sm:px-7')}>
        <p className="text-sm text-[#aaa398]">{reviews.length} guest reviews</p>
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search reviews</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a8378]" aria-hidden />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reviews..." className={cn(moduleField, 'pl-10')} />
        </label>
      </section>
      {message && <p role="alert" className="text-sm text-[#ff8a75]">{message}</p>}

      <section className="space-y-5">
        {filtered.map((review) => (
          <article key={review.id} className={cn(moduleCard, 'p-6 sm:p-7')}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className={cn(serif, 'text-2xl tracking-tight text-[#fffdf8]')}>{review.guest}</h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#aaa398]">Ref #{review.id.toUpperCase()}</span>
                </div>
                <p className={cn('mt-1 text-sm', moduleMuted)}>{review.source} · {reviewDate(review.date)}</p>
              </div>
              <label className="flex items-center gap-2">
                <span className="sr-only">Status for {review.guest}</span>
                <select
                  value={review.status}
                  onChange={(event) => save(review, { reply: review.reply ?? '', featured: Boolean(review.featured), status: event.target.value as Review['status'] })}
                  className={cn('h-9 cursor-pointer rounded-full border px-3.5 text-xs font-medium uppercase tracking-wide outline-none', statusClass[review.status])}
                >
                  <option value="new" className="bg-[#14110e] text-[#f4f0e8]">New</option>
                  <option value="replied" className="bg-[#14110e] text-[#f4f0e8]">Replied</option>
                  <option value="flagged" className="bg-[#14110e] text-[#f4f0e8]">Flagged</option>
                </select>
              </label>
            </div>

            <div className="mt-4 flex items-center gap-1" role="img" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} className={cn('size-4', index < review.rating ? 'fill-[#c6a15b] text-[#c6a15b]' : 'fill-white/10 text-white/10')} aria-hidden />
              ))}
            </div>
            <blockquote className="mt-3 text-[15px] leading-7 text-[#e2ddd3]">“{review.text}”</blockquote>

            {editing === review.id ? (
              <form
                className="mt-5 rounded-2xl border border-white/10 bg-[#0d0b09]/70 p-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  save(review, { reply, featured: Boolean(review.featured), status: reply.trim() ? 'replied' : review.status });
                }}
              >
                <label className="block text-sm font-medium text-[#e4cc96]" htmlFor={`reply-${review.id}`}>Hotel reply</label>
                <textarea id={`reply-${review.id}`} value={reply} maxLength={1000} onChange={(event) => setReply(event.target.value)} className={cn(moduleField, 'mt-2 h-24 resize-y py-2.5')} placeholder="Write a thoughtful response..." />
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditing(null)} className={cn(ghostBtn, 'h-9 px-4 text-xs')}>Cancel</button>
                  <button type="submit" disabled={pending} className={cn(goldBtn, 'h-9 px-4 text-xs')}>{pending ? 'Saving…' : 'Save reply'}</button>
                </div>
              </form>
            ) : review.reply ? (
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0d0b09]/70 p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-[#e4cc96]"><MessageSquareText className="size-4" aria-hidden /> General Manager Response · {reviewDate(review.date)}</p>
                <p className="mt-2 text-sm leading-6 text-[#e2ddd3]">{review.reply}</p>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => save(review, { reply: review.reply ?? '', featured: !review.featured, status: review.status })}
                className={cn('inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition', review.featured ? 'border-[#c6a15b]/50 bg-[#c6a15b]/15 text-[#e4cc96]' : 'border-white/12 text-[#aaa398] hover:bg-white/10 hover:text-[#f4f0e8]')}
              >
                <Sparkles className="size-3.5" aria-hidden /> {review.featured ? 'Featured' : 'Feature review'}
              </button>
              <button
                type="button"
                onClick={() => { setEditing(review.id); setReply(review.reply ?? ''); }}
                className="inline-flex items-center gap-2 px-2 py-2 text-sm font-medium text-[#e4cc96] transition hover:text-[#fffdf8]"
              >
                <MessageSquareText className="size-4" aria-hidden /> {review.reply ? 'Edit hotel reply' : 'Add hotel reply'}
              </button>
            </div>
          </article>
        ))}
        {!filtered.length && <p className={cn(moduleCard, 'p-10 text-center text-sm', moduleMuted)}>No reviews match your search.</p>}
      </section>
    </>
  );
}
