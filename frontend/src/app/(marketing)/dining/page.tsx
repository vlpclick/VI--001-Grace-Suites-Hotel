import type { Metadata } from 'next';
import { Coffee, Utensils, Wine } from 'lucide-react';
import { BlurText } from '@/components/effects/BlurText';
import { ClipMaskReveal } from '@/components/effects/ClipMaskReveal';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { EditorialCta } from '@/components/layout/EditorialCta';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Dining | Grace Suites',
  description: 'Calm mornings, in-suite dining, and warm hospitality at Grace Suites in Kanpur.',
};

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const DINING_NOTES = [
  {
    icon: Coffee,
    title: 'Unhurried Mornings',
    text: 'Start the day with freshly brewed tea or coffee in-suite, alongside warm breakfast service prepared to order.',
  },
  {
    icon: Utensils,
    title: 'In-Suite Service',
    text: 'Enjoy freshly prepared regional and comfort dishes delivered quietly to your suite lounge or dining corner.',
  },
  {
    icon: Wine,
    title: 'Evening Refreshments',
    text: 'Wind down after a day in Kanpur with curated beverages and light fare served with personal care.',
  },
];

export default function DiningPage() {
  return (
    <main className="bg-[#080808] text-[#F4F0E8]">
      <section className="mx-auto max-w-6xl px-[6vw] pt-[clamp(64px,8vw,112px)] pb-[clamp(48px,6vw,88px)]">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
          <ShinyText text="Grace Suites · Culinary Care" />
        </p>
        <h1 className={cn(serif, 'mt-4 max-w-[14ch] text-[clamp(44px,7vw,92px)] leading-[1.02] font-normal tracking-tight text-[#FFFDF8]')}>
          <BlurText text="Dining & lounge" />
        </h1>
        <p className="mt-6 max-w-[52ch] text-[15px] leading-7 text-muted-foreground">
          Thoughtful refreshments, warm breakfast mornings, and attentive in-suite dining designed around your schedule.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-[6vw] pb-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <TiltedCard maxTilt={5} scaleOnHover={1.01}>
          <ClipMaskReveal direction="center-x">
            <div className="overflow-hidden border border-primary/40 bg-[#120e0b]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gallery/684714948.jpg"
                alt="Suite kitchenette and dining corner at Grace Suites"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </ClipMaskReveal>
        </TiltedCard>

        <ul className="grid gap-4">
          {DINING_NOTES.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title}>
                <SpotlightCard className="border border-white/10 bg-[#120e0b]/80 p-6 transition-colors hover:border-primary/45">
                  <div className="flex items-start gap-4">
                    <Icon className="mt-1 size-5 shrink-0 text-[#C6A15B]" strokeWidth={1.5} aria-hidden />
                    <div>
                      <h2 className={cn(serif, 'text-2xl text-[#FFFDF8]')}>{item.title}</h2>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.text}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </li>
            );
          })}
        </ul>
      </section>

      <EditorialCta
        eyebrow="In-Suite Care"
        title="Plan your stay"
        emphasis="with us"
        description="Let us prepare for your arrival with breakfast preferences and early refreshments."
        ctaLabel="Reserve your stay"
        ctaHref="/booking"
        secondaryLabel="Contact concierge"
        secondaryHref="/contact"
        leftImage="/images/gallery/684714948.jpg"
        rightImage="/images/gallery/room9.jpg"
      />
    </main>
  );
}
