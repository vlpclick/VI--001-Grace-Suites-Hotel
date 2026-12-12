import { CONTACT, serif } from './contact-data';
import { cn } from '@/lib/utils';

const link =
  'underline decoration-primary/40 underline-offset-[8px] transition-colors hover:text-[var(--grace-gold-light)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[var(--grace-gold-light)]';

export function ContactDetails() {
  const rows = [
    {
      label: 'Phone',
      value: (
        <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className={link}>
          {CONTACT.phone}
        </a>
      ),
    },
    {
      label: 'WhatsApp',
      value: (
        <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className={link}>
          Message us
        </a>
      ),
    },
    {
      label: 'Email',
      value: (
        <a href={`mailto:${CONTACT.email}`} className={link}>
          {CONTACT.email}
        </a>
      ),
    },
    {
      label: 'Address',
      value: (
        <address className="not-italic">
          {CONTACT.addressLines.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </address>
      ),
    },
    { label: 'Front desk', value: CONTACT.hours },
  ];

  return (
    <dl className="border-b border-border">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1 border-t border-border py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
          <dt className="text-sm text-muted-foreground sm:pt-1">{r.label}</dt>
          <dd className={cn(serif, 'text-xl leading-8 text-foreground md:text-2xl')}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
