import { Suspense } from 'react';
import type { Metadata } from 'next';
import { BookingForm } from '@/components/booking/BookingForm';
import { BookingHero } from '@/components/booking/BookingHero';
import { StayDetails } from '@/components/booking/StayDetails';
import { HowItWorks } from '@/components/booking/HowItWorks';
import { SuitesPreview } from '@/components/booking/SuitesPreview';
import { BookingFaq } from '@/components/booking/BookingFaq';
import { ContactStrip } from '@/components/booking/ContactStrip';
import { createReservation } from '@/components/reservation/actions';
import { getSuiteCatalog } from '@/lib/rooms/catalog';

export const metadata: Metadata = {
  title: 'Reserve your stay | Grace Suites',
  description: 'Request a reservation at Grace Suites in Kanpur, Uttar Pradesh.',
};

export const dynamic = 'force-dynamic';

export default async function BookingPage() {
  const suites = (await getSuiteCatalog()).filter((suite) => suite.active);

  return (
    <main>
      <BookingHero />

      {/* The form card overlaps the hero photo */}
      <div id="reserve" className="relative z-10 -mt-40 scroll-mt-24 px-[5vw]">
        <Suspense fallback={null}>
          <BookingForm suites={suites} onSubmit={createReservation} />
        </Suspense>
      </div>

      <StayDetails />
      <HowItWorks />
      <SuitesPreview suites={suites} />
      <BookingFaq />
      <ContactStrip />
    </main>
  );
}
