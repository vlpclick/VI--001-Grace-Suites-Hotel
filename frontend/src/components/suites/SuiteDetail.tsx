import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CONTACT } from '@/components/contact/contact-data';
import { ClipMaskReveal } from '@/components/effects/ClipMaskReveal';
import { CountUp } from '@/components/effects/CountUp';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { PanoramaSection } from './PanoramaSection';
import { SuiteGallery } from './SuiteGallery';
import { MobileBookBar } from './MobileBookBar';
import { inr, type OtherRoom, type RoomDetail } from './suite-types';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const quiet =
  'text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]';

export function SuiteDetail({
  room,
  others,
  backHref,
}: {
  room: RoomDetail;
  others: OtherRoom[];
  backHref?: string;
}) {
  const bookHref = `/booking?suite=${encodeURIComponent(room.name)}`;
  const facts: [string, string][] = [
    ['Size', room.size],
    ['Bed', room.bed],
    ['Sleeps', room.occupancy],
    ['View', room.view],
  ];

  return (
    <main>
      <SuiteGallery name={room.name} priceSingle={room.priceSingle} images={room.images} backHref={backHref} />

      <section className="px-[6vw] py-[clamp(56px,7vw,104px)]">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
          <div>
            <p className={cn(serif, 'max-w-[34ch] text-[clamp(24px,2.6vw,32px)] leading-[1.35] text-[#fffdf8]/90')}>
              {room.description}
            </p>

            <dl className="mt-12 grid grid-cols-2 gap-y-8 border-y border-white/10 py-8 sm:grid-cols-4">
              {facts.map(([k, v]) => (
                <div key={k} className="pr-4">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className={cn(serif, 'mt-1.5 text-xl leading-snug')}>{v}</dd>
                </div>
              ))}
            </dl>

            <h2 className={cn(serif, 'mt-14 text-3xl font-normal tracking-tight md:text-4xl')}>What is included</h2>
            <ul className="mt-7 grid gap-x-10 sm:grid-cols-2">
              {room.amenities.map((a) => (
                <li key={a} className="flex items-center gap-4 border-t border-white/10 py-4 text-[15px]">
                  <span aria-hidden className="h-px w-5 flex-none bg-primary" />
                  {a}
                </li>
              ))}
            </ul>

            <div className="mt-14 border-l-2 border-primary/60 py-1 pl-6">
              <h2 className={cn(serif, 'text-2xl font-normal')}>Good to know</h2>
              <p className="mt-3 max-w-[56ch] text-[15px] leading-7 text-muted-foreground">
                Check-in is from {room.checkIn} and check-out is by {room.checkOut}. Rates are per night and taxes are
                extra. Plans change?{' '}
                <Link href="/reservation" className={quiet}>Manage your reservation</Link>.
              </p>
            </div>

            {room.panorama && (
              <PanoramaSection
                src={room.panorama}
                roomName={room.name}
                fallbackSrc={room.images[0]?.src}
              />
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <SpotlightCard
              spotlightColor="rgba(198, 161, 91, 0.16)"
              className="border border-primary/45 bg-[#120e0b] p-7 sm:p-8"
            >
              <h2 className={cn(serif, 'text-2xl font-normal')}>Rates</h2>

              <dl className="mt-6 grid grid-cols-2 gap-6 border-b border-white/10 pb-6">
                {([['Single occupancy', room.priceSingle], ['Double occupancy', room.priceDouble]] as const).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className={cn(serif, 'mt-1.5 text-3xl text-[var(--grace-gold-light)]')}>
                      <CountUp to={v} prefix="₹" />
                      <span className="ml-1 font-sans text-xs text-muted-foreground">/ night</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                Extra person {inr(room.extraPerson)} per night. Taxes extra.
              </p>

              <Link
                href={bookHref}
                className="group mt-7 flex h-14 items-center justify-center gap-3 border border-primary bg-primary text-[11px] tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-[var(--grace-gold-light)]"
              >
                Request this suite
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </Link>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                No payment now. We reply by email to confirm.
              </p>

              <p className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-muted-foreground">
                Prefer to talk?{' '}
                <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className={quiet}>{CONTACT.phone}</a>
              </p>
            </SpotlightCard>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t border-white/10 bg-card px-[6vw] py-[clamp(64px,8vw,112px)]">
          <div className="mx-auto max-w-6xl">
            <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>Other suites</h2>
            <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/rooms/${o.slug}`}
                    className="group block focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]"
                  >
                    <TiltedCard maxTilt={5} scaleOnHover={1.01}>
                      <ClipMaskReveal direction="up">
                        <div className="aspect-[4/3] overflow-hidden border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={o.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        </div>
                      </ClipMaskReveal>
                    </TiltedCard>
                    <h3 className={cn(serif, 'mt-5 text-2xl transition-colors group-hover:text-[var(--grace-gold-light)]')}>
                      {o.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">From {inr(o.priceSingle)} per night</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <MobileBookBar name={room.name} price={room.priceSingle} href={bookHref} />
    </main>
  );
}
