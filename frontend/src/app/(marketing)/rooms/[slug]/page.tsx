import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getSuiteBySlug } from '@/lib/rooms/catalog';
import {
  CHECK_IN_DISPLAY,
  CHECK_OUT_DISPLAY,
  EXTRA_PERSON_CHARGE,
  serif,
} from '@/components/suites/suites-data';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface RoomDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: RoomDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const suite = await getSuiteBySlug(slug);
  if (!suite) return { title: 'Suite not found | Grace Suites' };
  return {
    title: `${suite.name} | Grace Suites`,
    description: suite.description,
  };
}

export default async function RoomDetailPage({ params }: RoomDetailPageProps) {
  const { slug } = await params;
  const suite = await getSuiteBySlug(slug);
  if (!suite) notFound();

  const photos = suite.images.length > 0 ? suite.images : [suite.image];

  return (
    <main className="min-h-screen bg-[#080808] px-[6vw] pb-24 pt-32 text-[#F4F0E8]">
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2 md:items-start">
        <div className="space-y-3">
          <div
            role="img"
            aria-label={suite.name}
            className="aspect-[4/3] w-full border border-primary/40 bg-cover bg-center"
            style={{ backgroundImage: `url("${photos[0]}")`, backgroundPosition: suite.position }}
          />
          {photos.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {photos.slice(1).map((img, idx) => (
                <div
                  key={img}
                  role="img"
                  aria-label={`${suite.name} view ${idx + 2}`}
                  className="aspect-[4/3] border border-white/15 bg-cover bg-center"
                  style={{ backgroundImage: `url("${img}")` }}
                />
              ))}
            </div>
          )}
        </div>
        <div>
          <Link
            href="/suites"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#E4CC96] hover:text-[#F4F0E8]"
          >
            <ArrowLeft className="size-3.5" aria-hidden /> All suites
          </Link>
          <h1 className={cn(serif, 'mt-5 text-4xl font-normal tracking-tight md:text-5xl')}>
            {suite.name}
          </h1>
          <p className={cn(serif, 'mt-3 text-xl text-[var(--grace-gold-light)]')}>
            {suite.tagline}
          </p>
          <p className="mt-5 text-[15px] leading-7 text-muted-foreground">{suite.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-border pt-6 text-sm">
            <div>
              <dt className="text-muted-foreground">Single occupancy</dt>
              <dd className="mt-1 text-foreground">
                ₹{suite.singleRate.toLocaleString('en-IN')} / night
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Double occupancy</dt>
              <dd className="mt-1 text-foreground">
                ₹{suite.doubleRate.toLocaleString('en-IN')} / night
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Extra person</dt>
              <dd className="mt-1 text-foreground">
                ₹{EXTRA_PERSON_CHARGE.toLocaleString('en-IN')} / night
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Check-in / Check-out</dt>
              <dd className="mt-1 text-foreground">
                {CHECK_IN_DISPLAY} / {CHECK_OUT_DISPLAY}
              </dd>
            </div>
          </dl>

          <ul className="mt-6 grid gap-1.5 border-t border-border pt-6 text-sm text-muted-foreground">
            {suite.features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span aria-hidden className="h-px w-4 bg-primary" />
                {feature}
              </li>
            ))}
          </ul>

          <Link
            href={`/booking?suite=${encodeURIComponent(suite.name)}`}
            className="mt-8 inline-flex h-12 items-center gap-3 border border-primary bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-[var(--grace-gold-light)]"
          >
            Request this suite <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </main>
  );
}
