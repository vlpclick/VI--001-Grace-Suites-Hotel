import { CONTACT, serif } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

export function ContactStrip() {
  return (
    <section className="bg-[#F4F0E8] px-[6vw] py-[clamp(72px,9vw,120px)] text-center text-[#080808]">
      <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
        Prefer to talk it through?
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-7 text-[#57534B]">
        Call or write to us and we will help you choose the right suite and dates.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-10">
        <a
          href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}
          className={cn(serif, 'text-2xl text-[#94733B] underline decoration-[#94733B]/40 underline-offset-8')}
        >
          {CONTACT.phone}
        </a>
        <a
          href={`mailto:${CONTACT.email}`}
          className={cn(serif, 'text-2xl text-[#94733B] underline decoration-[#94733B]/40 underline-offset-8')}
        >
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
}
