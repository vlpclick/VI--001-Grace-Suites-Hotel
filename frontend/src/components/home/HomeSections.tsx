'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, MapPin } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG } from '@/lib/constants';

const suiteStories = [
  {
    number: '01',
    name: 'The Deluxe King',
    description: 'A considered retreat for a restorative night and a slower morning.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1800&q=85',
    href: '/rooms/grace-deluxe-king',
  },
  {
    number: '02',
    name: 'The Executive Suite',
    description: 'A little more room to settle in, make plans, or simply pause.',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85',
    href: '/rooms/grace-executive-suite',
  },
];

const galleryFrames = [
  { label: 'A quiet moment', image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=82' },
  { label: 'Room to unwind', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=82' },
  { label: 'An evening in', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=82' },
  { label: 'Details that welcome', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=82' },
];

function pinHorizontalStory(
  root: HTMLElement,
  sectionSelector: string,
  viewportSelector: string,
  trackSelector: string,
) {
  const section = root.querySelector<HTMLElement>(sectionSelector);
  const viewport = root.querySelector<HTMLElement>(viewportSelector);
  const track = root.querySelector<HTMLElement>(trackSelector);
  if (!section || !viewport || !track) return;

  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  if (distance() === 0) return;

  gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      pin: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      scrub: 1,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });
}

export function HomeSections() {
  const storyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const story = storyRef.current;
    if (!story || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 36,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 84%',
            once: true,
          },
        });
      });

      const media = gsap.matchMedia();
      media.add('(min-width: 960px)', () => {
        pinHorizontalStory(story, '.suite-story', '.suite-track-viewport', '.suite-track');
        pinHorizontalStory(story, '.gallery-story', '.gallery-track-viewport', '.gallery-track');
      });
    }, story);

    return () => context.revert();
  }, []);

  return (
    <div ref={storyRef} className="home-story bg-[#080808] text-[#F4F0E8]">
      <section id="philosophy" className="philosophy-section grid grid-cols-1 items-center gap-10 bg-[#151515] px-6 py-24 md:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[9vw] lg:py-40" aria-labelledby="philosophy-title">
        <div
          className="philosophy-image order-2 min-h-[390px] bg-cover bg-center lg:order-1 lg:min-h-[520px]"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=85")' }}
          aria-hidden="true"
        />
        <div className="philosophy-copy order-1 max-w-xl lg:order-2" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">A welcome, considered</p>
          <h2 id="philosophy-title" className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
            Arrive as you are.
            <em className="block font-normal text-[#E4CC96]"> Leave feeling restored.</em>
          </h2>
          <span className="my-7 block h-px w-16 bg-[#C6A15B]" aria-hidden="true" />
          <p className="max-w-lg text-[13px] leading-8 text-[#F4F0E8]/70">
            At GRACE SUITES, the best kind of luxury is the kind that lets you exhale. Thoughtful spaces,
            an unhurried atmosphere, and a warm welcome in Kanpur.
          </p>
          <Link href="/about" className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline transition-colors hover:text-[#E4CC96]">
            Discover our story <ArrowUpRight aria-hidden="true" />
          </Link>
          <span className="mt-12 flex items-center gap-4 font-heading text-lg tracking-[0.1em] text-[#E4CC96]">
            GRACE SUITES <span className="font-sans text-[8px] tracking-[0.22em] text-[#F4F0E8]/45">BY MVR</span>
          </span>
        </div>
      </section>

      <section id="suites" className="suite-story flex min-h-screen flex-col justify-center overflow-hidden bg-[#080808] py-24 lg:min-h-[100svh]" aria-labelledby="suite-story-title">
        <div className="suite-story-heading grid grid-cols-1 items-end gap-3 px-6 pb-8 sm:px-12 lg:grid-cols-[1fr_auto] lg:px-[8vw]" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">Rest, your way</p>
          <h2 id="suite-story-title" className="font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
            The suites <em className="font-normal text-[#E4CC96]">collection</em>
          </h2>
          <p className="text-xs text-[#AAA398]">Find the space that feels right for your stay.</p>
          <span className="suite-scroll-hint hidden items-center gap-2 pb-1 text-[8px] uppercase tracking-[0.16em] text-[#E4CC96] lg:inline-flex">
            <ArrowDownRight aria-hidden="true" className="h-4 w-4" /> Scroll to explore
          </span>
        </div>
        <div
          className="suite-track-viewport w-full overflow-x-auto overscroll-x-contain"
          role="region"
          aria-label="Featured suites; scroll horizontally to explore"
          tabIndex={0}
        >
          <div className="suite-track flex w-max gap-3 px-6 will-change-transform sm:gap-5 sm:px-12 lg:gap-5 lg:px-[8vw]">
            {suiteStories.map((suite) => (
              <article
                key={suite.number}
                className="suite-story-card relative flex h-[490px] w-[86vw] shrink-0 items-end overflow-hidden bg-cover bg-center p-7 sm:h-[58vh] sm:w-[78vw] sm:p-12 lg:h-[58vh] lg:max-h-[650px] lg:min-h-[410px] lg:w-[76vw] lg:p-16"
                style={{ backgroundImage: `url("${suite.image}")` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/80 via-[#080808]/30 to-[#080808]/10" aria-hidden="true" />
                <span className="absolute right-6 top-6 font-heading text-xl text-[#E4CC96]">
                  {suite.number} <span className="font-sans text-[8px] tracking-[0.15em] text-[#F4F0E8]/55">/ 02</span>
                </span>
                <div className="suite-card-copy relative z-10 w-full max-w-md">
                  <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">GRACE SUITES · KANPUR</p>
                  <h3 className="mt-3 font-heading text-4xl font-normal leading-none sm:text-6xl">{suite.name}</h3>
                  <p className="mt-4 max-w-sm text-xs leading-6 text-[#F4F0E8]/75">{suite.description}</p>
                  <Link href={suite.href} className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]">
                    Explore this suite <ArrowUpRight aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
            <div className="suite-track-end flex w-[76vw] shrink-0 flex-col items-start justify-center bg-[#151515] p-8 sm:w-[50vw] sm:p-12 lg:w-[46vw]">
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">Find your place</p>
              <h3 className="mt-4 font-heading text-4xl font-normal leading-none sm:text-6xl">Your stay, <em className="font-normal text-[#E4CC96]">your pace.</em></h3>
              <Link href="/suites" className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]">
                View all suites <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="comfort-section grid grid-cols-1 items-center gap-10 bg-[#F4F0E8] px-6 py-24 text-[#080808] md:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[9vw] lg:py-36" aria-labelledby="comfort-title">
        <div className="comfort-copy max-w-xl" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">The art of comfort</p>
          <h2 id="comfort-title" className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
            Made for the moments <em className="font-normal text-[#94733B]">in between.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#57534B]">
            A good stay is more than a place to sleep. It is room to slow down, thoughtful details,
            and the ease of feeling looked after.
          </p>
          <ul className="comfort-list mt-8 grid list-none gap-0 p-0">
            <li className="flex items-center gap-4 border-t border-[#080808]/15 py-4 font-heading text-lg text-[#34312C]"><span className="font-sans text-[8px] tracking-[0.15em] text-[#94733B]">01</span> A softer place to land</li>
            <li className="flex items-center gap-4 border-t border-[#080808]/15 py-4 font-heading text-lg text-[#34312C]"><span className="font-sans text-[8px] tracking-[0.15em] text-[#94733B]">02</span> Space to settle into your own rhythm</li>
            <li className="flex items-center gap-4 border-t border-[#080808]/15 py-4 font-heading text-lg text-[#34312C]"><span className="font-sans text-[8px] tracking-[0.15em] text-[#94733B]">03</span> A warm, personal welcome</li>
          </ul>
        </div>
        <div
          className="comfort-image min-h-[360px] bg-cover bg-center sm:min-h-[480px]"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=85")' }}
          role="img"
          aria-label="Illustrative warm hotel suite interior"
        />
      </section>

      <section
        className="experience-section relative grid min-h-[620px] place-items-center bg-cover bg-center px-5 py-20 sm:min-h-[690px] sm:px-8"
        style={{ backgroundImage: 'linear-gradient(90deg, rgb(8 8 8 / 70%), rgb(8 8 8 / 32%), rgb(8 8 8 / 66%)), url("https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=85")' }}
        aria-labelledby="experience-title"
      >
        <div className="experience-panel w-full max-w-2xl border border-[#E4CC96]/50 bg-[#080808]/75 px-7 py-12 text-center backdrop-blur-md sm:px-14 sm:py-16" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">More than a place to stay</p>
          <h2 id="experience-title" className="mt-5 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl">
            Make room for <em className="font-normal text-[#E4CC96]">what matters.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[13px] leading-7 text-[#F4F0E8]/70">
            Whether Kanpur is a destination or a welcome pause along the way, let your stay be the
            easy part of the journey.
          </p>
          <Link href="/contact" className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]">
            Get in touch <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="gallery" className="gallery-story flex min-h-screen flex-col justify-center bg-[#151515] py-24" aria-labelledby="gallery-title">
        <div className="gallery-story-heading px-6 pb-8 sm:px-12 lg:px-[8vw]" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">A sense of place</p>
          <h2 id="gallery-title" className="mt-5 max-w-3xl font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
            The feeling of <em className="font-normal text-[#E4CC96]">Grace.</em>
          </h2>
          <p className="mt-3 text-[11px] leading-6 text-[#AAA398]">Illustrative imagery. Property photography can be added here when available.</p>
        </div>
        <div
          className="gallery-track-viewport w-full overflow-x-auto overscroll-x-contain"
          role="region"
          aria-label="Hotel image gallery; scroll horizontally to explore"
          tabIndex={0}
        >
          <div className="gallery-track flex w-max items-center gap-3 px-6 will-change-transform sm:gap-5 sm:px-12 lg:px-[8vw]">
            {galleryFrames.map((frame, index) => (
              <figure
                key={frame.label}
                className={`gallery-frame relative m-0 h-[420px] w-[78vw] shrink-0 bg-cover bg-center sm:h-[53vh] sm:w-[60vw] lg:h-[53vh] lg:max-h-[580px] lg:min-h-[330px] lg:w-[43vw] ${index === 1 || index === 3 ? 'sm:h-[43vh]' : ''}`}
                style={{ backgroundImage: `linear-gradient(0deg, rgb(8 8 8 / 72%), transparent 48%), url("${frame.image}")` }}
              >
                <figcaption className="absolute bottom-5 left-5 text-lg text-[#F4F0E8]">
                  <span className="mr-3 font-sans text-[8px] tracking-[0.16em] text-[#E4CC96]">0{index + 1}</span>
                  {frame.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
        <Link href="/gallery" className="gallery-link mx-6 mt-7 inline-flex items-center gap-3 self-start text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96] sm:mx-12 lg:mx-[8vw]">
          Explore the gallery <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>

      <section id="location" className="location-section relative grid min-h-[570px] grid-cols-1 items-center gap-9 overflow-hidden bg-[#080808] px-6 py-24 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-[12vw]" aria-labelledby="location-title">
        <div className="location-mark relative grid min-h-[220px] place-items-center overflow-hidden border border-[#E4CC96]/20 bg-[#0B0B0B] lg:min-h-[310px]" aria-hidden="true">
          <span className="absolute h-36 w-36 rounded-full border border-[#C6A15B]/45" />
          <MapPin className="relative z-10 h-10 w-10 bg-[#080808] p-2 text-[#C6A15B]" />
          <span className="absolute h-[66%] w-px rotate-[38deg] bg-[#E4CC96]/20" />
          <span className="absolute h-[66%] w-px -rotate-[38deg] bg-[#E4CC96]/20" />
        </div>
        <div className="location-copy max-w-xl" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">A city worth discovering</p>
          <h2 id="location-title" className="mt-5 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl">
            A gracious welcome <em className="font-normal text-[#E4CC96]">in Kanpur.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#F4F0E8]/70">Make GRACE SUITES your starting point for time well spent in the city.</p>
          <a
            className="mt-6 inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
            href="https://www.google.com/maps/search/?api=1&query=GRACE+SUITES+by+MVR+Kanpur"
            target="_blank"
            rel="noreferrer"
          >
            Search GRACE SUITES on Maps <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <div className="location-caption absolute bottom-5 right-6 text-[8px] uppercase tracking-[0.18em] text-[#F4F0E8]/40 sm:right-12 lg:right-[12vw]">
          {SITE_CONFIG.location} <span className="px-2 text-[#C6A15B]">·</span> India
        </div>
      </section>

      <section className="booking-close flex min-h-[510px] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_100%,rgb(198_161_91_/_12%),transparent_55%),#151515] px-6 py-24 text-center" aria-labelledby="booking-close-title">
        <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">Your time begins here</p>
        <h2 id="booking-close-title" className="mt-5 max-w-4xl font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
          Your exceptional stay <em className="font-normal text-[#E4CC96]">starts with a hello.</em>
        </h2>
        <p className="mt-5 max-w-lg text-[13px] leading-7 text-[#F4F0E8]/70">Tell us what brings you to Kanpur. We’ll be glad to help you plan your stay.</p>
        <div className="booking-close-actions mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
          <Link href="/booking" className="gold-button inline-flex min-h-12 items-center gap-3 bg-[#C6A15B] px-6 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]">
            Book your stay <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link href="/contact" className="text-link inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]">
            Make an enquiry <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
