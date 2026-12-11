import { Clock, MapPin, Mail } from 'lucide-react';
import { CHECK_IN_TIME, CHECK_OUT_TIME, CONTACT, serif } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

const items = [
  {
    icon: Clock,
    title: 'Arrival and departure',
    text: `Check in from ${CHECK_IN_TIME}, check out by ${CHECK_OUT_TIME}.`,
  },
  {
    icon: MapPin,
    title: 'Where to find us',
    text: CONTACT.address,
  },
  {
    icon: Mail,
    title: 'A reply from a person',
    text: 'Every request is read by our team, and we answer by email.', // TODO: add your reply time
  },
];

export function StayDetails() {
  return (
    <section className="px-[6vw] py-[clamp(72px,9vw,120px)]">
      <ul className="mx-auto grid max-w-5xl gap-10 md:grid-cols-3 md:gap-0">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="md:border-l md:border-border md:px-8 md:first:border-l-0 md:first:pl-0">
            <Icon className="size-5 text-primary" strokeWidth={1.4} aria-hidden />
            <h3 className={cn(serif, 'mt-5 text-2xl font-normal')}>{title}</h3>
            <p className="mt-2 max-w-[34ch] text-[15px] leading-7 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
