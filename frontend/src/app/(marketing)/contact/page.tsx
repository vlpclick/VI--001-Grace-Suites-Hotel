import type { Metadata } from 'next';
import { ContactHero } from '@/components/contact/ContactHero';
import { ContactDetails } from '@/components/contact/ContactDetails';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactMap } from '@/components/contact/ContactMap';
import { GettingHere } from '@/components/contact/GettingHere';
import { ContactCta } from '@/components/contact/ContactCta';
import { submitContact } from './actions';

export const metadata: Metadata = {
  title: 'Contact | Grace Suites',
  description: 'Contact Grace Suites in Kanpur, Uttar Pradesh by phone, WhatsApp, email or message.',
};

export default function ContactPage() {
  return (
    <main>
      <ContactHero />

      <section className="px-[6vw]">
        <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
          <ContactDetails />
          <ContactForm onSubmit={submitContact} />
        </div>
      </section>

      <ContactMap />
      <GettingHere />
      <ContactCta />
    </main>
  );
}
