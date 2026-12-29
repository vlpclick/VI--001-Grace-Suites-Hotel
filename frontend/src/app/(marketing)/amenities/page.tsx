import type { Metadata } from 'next';
import { Coffee, ConciergeBell, Sparkles, Wifi } from 'lucide-react';
import { BlurText } from '@/components/effects/BlurText';
import { ClipMaskReveal } from '@/components/effects/ClipMaskReveal';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { EditorialCta } from '@/components/layout/EditorialCta';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Amenities | Grace Suites',
  description: 'Thoughtful amenities and guest services at Grace Suites By MVR in Kanpur.',
};

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const AMENITIES = [
  {
    icon: ConciergeBell,
    title: '24-Hour Front Desk & Concierge',
    description: 'Warm personal assistance for late check-ins, local travel, airport transfers, and Kanpur city guidance.',
  },
  {
    icon: Wifi,
    title: 'High-Speed Workspace Connectivity',
    description: 'Reliable Wi-Fi across every room and lounge, paired with dedicated writing desks for calm, focused work.',
  },
  {
    icon: Coffee,
    title: 'In-Suite Kitchenette & Refreshments',
    description: 'Mini-fridge, curated tea and coffee setup, and attentive daily housekeeping tailored to your schedule.',
  },
  {
    icon: Sparkles,
    title: 'Serene Lounge & Sitting Corners',
    description: 'Quiet sun-drenched alcoves, crisp linens, and sound-insulated rooms designed for restorative sleep.',
  },
];

export default function AmenitiesPage() {
  return (
    <main className="bg-[#080808] text-[#F4F0E8]">
      <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(64px,8vw,112px)] pb-[clamp(48px,6vw,88px)]">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
          <ShinyText text="Grace Suites · Thoughtful Comfort" />
        </p>
        <h1 className={cn(serif, 'mt-4 max-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#FFFDF8]')}>
          <BlurText text="Hotel amenities" />
        </h1>
        <p className="mt-6 max-w-[52ch] text-[15px] leading-7 text-muted-foreground">
          Every detail at Grace Suites is shaped around quiet ease—from restful bedding and workspace comfort to 24-hour personal care.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-[6vw] pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <ul className="grid gap-4 sm:grid-cols-2">
          {AMENITIES.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title}>
                <SpotlightCard className="h-full border border-white/10 bg-[#120e0b]/80 p-6 transition-colors hover:border-primary/45">
                  <Icon className="size-5 text-[#C6A15B]" strokeWidth={1.5} aria-hidden />
                  <h2 className={cn(serif, 'mt-4 text-2xl text-[#FFFDF8]')}>{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                </SpotlightCard>
              </li>
            );
          })}
        </ul>

        <TiltedCard maxTilt={5} scaleOnHover={1.01}>
          <ClipMaskReveal direction="up">
            <div className="overflow-hidden border border-primary/40 bg-[#120e0b]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gallery/room9.jpg"
                alt="The lounge area at Grace Suites"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </ClipMaskReveal>
        </TiltedCard>
      </section>

      <EditorialCta
        eyebrow="Grace Suites · Hospitality"
        title="Ready to"
        emphasis="settle in?"
        description="Reserve directly with our front desk team for flexible arrival and local assistance in Kanpur."
        ctaLabel="Reserve your stay"
        ctaHref="/booking"
        secondaryLabel="View our suites"
        secondaryHref="/suites"
        leftImage="/images/gallery/room2.jpg"
        rightImage="/images/gallery/room8.jpg"
      />
    </main>
  );
}
