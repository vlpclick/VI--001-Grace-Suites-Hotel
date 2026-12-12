import type { Metadata } from 'next';
import { ReservationManager } from '@/components/reservation/ReservationManager';
import { CANCEL_CUTOFF_HOURS } from '@/components/reservation/policy';
import { CONTACT } from '@/components/contact/contact-data';

export const metadata: Metadata = {
  title: 'Your reservation | Grace Suites',
  description: 'Look up, add to your calendar or cancel your Grace Suites reservation.',
  robots: { index: false, follow: false }, // private utility page
};

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export default async function ReservationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const sp = await searchParams;
  const initialReference = typeof sp.ref === 'string' ? sp.ref.slice(0, 20) : '';

  return (
    <main>
      <ReservationManager initialReference={initialReference} />

      <section className="border-t border-border bg-card px-[6vw] py-[clamp(48px,6vw,88px)]">
        <div className="mx-auto max-w-3xl">
          <h2 className={`${serif} text-3xl font-normal tracking-tight md:text-4xl`}>About cancelling</h2>
          <p className="mt-4 max-w-[58ch] text-[15px] leading-7 text-muted-foreground">
            You can cancel online up to {CANCEL_CUTOFF_HOURS} hours before check-in. After that, or if you
            need to change your dates, call us on {CONTACT.phone} and we will help. {/* TODO: add refund details */}
          </p>
        </div>
      </section>
    </main>
  );
}
