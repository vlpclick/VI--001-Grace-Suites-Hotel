import Link from 'next/link';
import { BlurText } from '@/components/effects/BlurText';
import { Magnet } from '@/components/effects/Magnet';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { Button } from '@/components/ui/button';
import { CONTACT } from '@/components/contact/contact-data';
import { FaqAccordion } from './FaqAccordion';
import { HOME_FAQ } from './home-data';
import { cn } from '@/lib/utils';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const quiet =
  'text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]';

export function HomeFaq() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative z-10 scroll-mt-24 bg-[#080808] px-[6vw] py-[clamp(72px,9vw,128px)]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-[0.8fr_1.4fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="section-eyebrow">
            <ShinyText text="Good to know" />
          </p>
          <h2
            id="faq-title"
            className={cn(serif, 'mt-4 text-[clamp(38px,5vw,60px)] leading-[1.04] font-normal tracking-tight')}
          >
            <BlurText text="Questions, answered" />
          </h2>
          <p className="mt-5 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">
            The things guests ask us most before they arrive.
          </p>

          <SpotlightCard
            spotlightColor="rgba(198, 161, 91, 0.22)"
            className="mt-10 border border-primary/40 bg-[#100d09] p-6"
          >
            <p className={cn(serif, 'text-2xl')}>Cannot find your answer?</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Write or call and a real person will reply.
            </p>
            <div className="mt-4 grid gap-1.5 text-sm">
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className={quiet}>
                {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className={quiet}>
                {CONTACT.email}
              </a>
            </div>
            <div className="mt-6">
              <Magnet padding={28} strength={4}>
                <Button
                  nativeButton={false}
                  render={<Link href="/contact" />}
                  className="h-12 rounded-none border border-primary bg-primary px-8 text-[10px] tracking-[0.16em] text-primary-foreground uppercase hover:bg-[var(--grace-gold-light)]"
                >
                  Contact us
                </Button>
              </Magnet>
            </div>
          </SpotlightCard>
        </div>

        <FaqAccordion items={HOME_FAQ} />
      </div>
    </section>
  );
}
