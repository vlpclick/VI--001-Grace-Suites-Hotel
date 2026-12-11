import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQ, serif } from '@/components/booking/booking-data';
import { cn } from '@/lib/utils';

export function BookingFaq() {
  return (
    <section className="bg-card px-[6vw] py-[clamp(72px,9vw,120px)]">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.6fr] md:gap-20">
        <h2 className={cn(serif, 'text-4xl font-normal tracking-tight md:text-5xl')}>
          Before you book
        </h2>
        <Accordion multiple={false} className="w-full">
          {FAQ.map((item, i) => (
            <AccordionItem key={item.q} value={`faq-${i}`} className="border-border">
              <AccordionTrigger className="py-5 text-left text-base font-normal hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="max-w-[56ch] text-[15px] leading-7 text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
