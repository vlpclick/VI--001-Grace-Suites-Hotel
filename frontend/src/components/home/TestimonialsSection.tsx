'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Quote, Star } from 'lucide-react';

const testimonials = [
  {
    quote: 'Quiet, beautiful room and the staff remembered our names. The garden view is lovely.',
    name: 'Clara V.',
    source: 'Google review',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80',
  },
  {
    quote: 'Breakfast was excellent and airport pick-up was on time.',
    name: 'Ananya R.',
    source: 'Guest feedback',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&h=160&q=80',
  },
  {
    quote: 'A calm place in a busy city. Would stay again.',
    name: 'Sophie L.',
    source: 'Google review',
    photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=160&h=160&q=80',
  },
];

export function TestimonialsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      className="relative isolate overflow-hidden bg-[#F4F0E8] px-6 py-24 text-[#15120d] sm:px-12 sm:py-32 lg:px-[8vw] lg:py-40"
      aria-labelledby="testimonials-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(198_161_91/16%),transparent_55%)]"
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-20 size-[26rem] rounded-full border border-[#94733B]/10"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
      />

      <div className="relative mx-auto max-w-[1300px]">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-[9px] uppercase tracking-[0.28em] text-[#94733B]">As told by our guests</p>
          <h2
            id="testimonials-title"
            className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Little moments.
            <em className="block font-normal text-[#94733B]">Lasting impressions.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[13px] leading-7 text-[#57534B]">
            The details of a stay are best told by the people who have experienced them.
          </p>
          <p className="mt-3 text-[9px] uppercase tracking-[0.12em] text-[#7b715f]">
            Guest feedback · Portraits are illustrative
          </p>
        </motion.div>

        <div className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.name}
              initial={reduceMotion ? false : { opacity: 0, y: 34 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              whileHover={reduceMotion ? undefined : { y: -7, rotate: index === 1 ? 0 : index === 0 ? -0.5 : 0.5 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.7,
                delay: reduceMotion ? 0 : index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative flex min-h-[300px] flex-col overflow-hidden border border-[#94733B]/20 bg-white/55 p-7 shadow-[0_16px_50px_rgb(43_34_18/5%)] backdrop-blur-sm transition-colors hover:bg-white/80 sm:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute -right-3 -top-4 text-[#C6A15B]/10 transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110"
              >
                <Quote className="size-24" strokeWidth={1} />
              </span>
              <div className="relative flex items-center justify-between gap-3 border-b border-[#94733B]/20 pb-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    role="img"
                    aria-label="Illustrative guest portrait"
                    className="size-12 shrink-0 rounded-full border border-[#C6A15B]/45 bg-cover bg-center shadow-[0_4px_16px_rgb(43_34_18/15%)]"
                    style={{ backgroundImage: `url("${testimonial.photo}")` }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium tracking-wide text-[#27231c]">{testimonial.name}</p>
                    <p className="mt-1 truncate text-[9px] uppercase tracking-[0.12em] text-[#7b715f]">{testimonial.source}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0.5" role="img" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star key={starIndex} className="size-3 fill-[#C6A15B] text-[#C6A15B] sm:size-3.5" aria-hidden="true" />
                  ))}
                </div>
              </div>
              <blockquote className="relative mt-6 flex-1 font-heading text-[25px] leading-[1.28] text-[#27231c] sm:text-[27px]">
                “{testimonial.quote}”
              </blockquote>
              <div className="mt-7 flex justify-end">
                <span aria-hidden="true" className="mb-1 h-px w-9 bg-[#C6A15B] transition-all duration-500 group-hover:w-14" />
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: reduceMotion ? 0 : 0.2 }}
          className="mt-12 flex justify-center lg:mt-16"
        >
          <Link
            href="/booking"
            className="group inline-flex min-h-12 items-center gap-3 bg-[#15120d] px-6 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline transition-colors hover:bg-[#C6A15B] hover:text-[#080808] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#94733B]"
          >
            Make your own memories
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
