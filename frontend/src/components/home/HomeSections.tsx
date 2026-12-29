'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurText } from '@/components/effects/BlurText';
import { DecryptedText } from '@/components/effects/DecryptedText';
import { Magnet } from '@/components/effects/Magnet';
import { ScrollVelocity } from '@/components/effects/ScrollVelocity';
import { ShinyText } from '@/components/effects/ShinyText';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TiltedCard } from '@/components/effects/TiltedCard';
import { SITE_CONFIG } from '@/lib/constants';
import { GSAP_EASE, prefersReducedMotion } from '@/lib/motion';

const suiteStories = [
  {
    number: '01',
    name: 'Executive Premium',
    rate: '₹3,999 / night',
    meta: '280 sq ft · Queen / King bed',
    description: 'A considered retreat with crisp accents, plush bedding, dedicated work desk, and a calm morning rhythm.',
    image: '/images/gallery/684714058.jpg',
    href: '/rooms/executive-premium',
  },
  {
    number: '02',
    name: 'Executive Premium Suite',
    rate: '₹5,999 / night',
    meta: '380 sq ft · King or Twin beds',
    description: 'Generous suite living with a soft lounge corner, kitchenette nook, and sunlit city-facing windows.',
    image: '/images/gallery/684716070.jpg',
    href: '/rooms/executive-premium-suite',
  },
  {
    number: '03',
    name: 'MVR Executive Premium Suite',
    rate: '₹6,999 / night',
    meta: '480 sq ft · Private balcony & lounge',
    description: 'Our signature suite with a private furnished balcony, separate lounge seating, and extra room to unwind.',
    image: '/images/gallery/684714922.jpg',
    href: '/rooms/mvr-executive-premium-suite',
  },
] as const;

const comfortMoments = [
  {
    index: '01',
    title: 'A softer place to land',
    note: 'Crisp cottons, quiet acoustic rooms, and gentle evening lighting after travel.',
    image: '/images/gallery/room1.jpg',
    alt: 'Crisp bedding and soft evening light in a Grace Suites room',
  },
  {
    index: '02',
    title: 'Space to settle into your own rhythm',
    note: 'Corner lounge seating and thoughtful layouts that feel lived-in, never rushed.',
    image: '/images/gallery/684716070.jpg',
    alt: 'A softly lit sitting area in a Grace Suites room',
  },
  {
    index: '03',
    title: 'A warm, personal welcome',
    note: 'A 24-hour lobby team ready by name from arrival through check-out.',
    image: '/images/gallery/room9.jpg',
    alt: 'The inviting guest lounge and reception desk at Grace Suites',
  },
] as const;

const kanpurNodes = [
  {
    id: 'central',
    label: 'Kanpur Central',
    time: '15 min drive',
    detail: 'Direct city-corridor access to main rail arrivals',
    pos: 'top-6 left-6',
  },
  {
    id: 'airport',
    label: 'Kanpur Airport',
    time: '25 min drive',
    detail: 'Chauffeur airport pick-up available on request',
    pos: 'top-6 right-6',
  },
  {
    id: 'civil-lines',
    label: 'Civil Lines',
    time: '10 min drive',
    detail: 'Business, dining, and riverfront promenades nearby',
    pos: 'bottom-16 left-6',
  },
] as const;

const galleryFrames = [
  {
    label: 'A quiet sitting corner',
    subtitle: 'Daylight & calm',
    image: '/images/gallery/684714709.jpg',
    span: 'md:col-span-6 lg:col-span-5 lg:row-span-2 min-h-[340px] lg:min-h-[480px]',
  },
  {
    label: 'Balcony retreat',
    subtitle: 'MVR Suite',
    image: '/images/gallery/684714922.jpg',
    span: 'md:col-span-6 lg:col-span-7 min-h-[240px]',
  },
  {
    label: 'Warm reception lounge',
    subtitle: '24-hour welcome',
    image: '/images/gallery/room9.jpg',
    span: 'md:col-span-6 lg:col-span-4 min-h-[220px]',
  },
  {
    label: 'The botanical staircase',
    subtitle: 'Atrium light',
    image: '/images/gallery/room6.jpg',
    span: 'md:col-span-6 lg:col-span-3 min-h-[220px]',
  },
] as const;

export function HomeSections() {
  const storyRef = useRef<HTMLDivElement>(null);
  const [activeSuite, setActiveSuite] = useState(0);
  const [activeComfort, setActiveComfort] = useState(0);
  const [activeNode, setActiveNode] = useState(0);

  useEffect(() => {
    const story = storyRef.current;
    if (!story || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 36,
          duration: 0.85,
          ease: GSAP_EASE,
          scrollTrigger: {
            trigger: element,
            start: 'top 84%',
            once: true,
          },
        });
      });

      gsap.from('.bento-gallery-tile', {
        autoAlpha: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.1,
        ease: GSAP_EASE,
        scrollTrigger: {
          trigger: '.gallery-story',
          start: 'top 76%',
          once: true,
        },
      });

      gsap.fromTo(
        '.experience-backdrop',
        { scale: 1.16, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.experience-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );

      gsap.to('.location-orbit-outer', {
        rotation: 90,
        ease: 'none',
        scrollTrigger: {
          trigger: '.location-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.location-orbit-inner', {
        rotation: -120,
        ease: 'none',
        scrollTrigger: {
          trigger: '.location-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.booking-crest', {
        rotation: 360,
        duration: 36,
        repeat: -1,
        ease: 'none',
      });

      const media = gsap.matchMedia();
      media.add('(min-width: 960px)', () => {
        gsap.fromTo(
          '.booking-vignette-left',
          { yPercent: 18 },
          {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: '.booking-close',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          '.booking-vignette-right',
          { yPercent: -18 },
          {
            yPercent: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: '.booking-close',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }, story);

    return () => context.revert();
  }, []);

  return (
    <div ref={storyRef} className="home-story bg-[#080808] text-[#F4F0E8]">
      <section id="philosophy" className="philosophy-section grid grid-cols-1 items-center gap-10 bg-[#151515] px-6 py-24 md:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[9vw] lg:py-40" aria-labelledby="philosophy-title">
        <div
          className="philosophy-image order-2 min-h-[390px] bg-cover bg-center lg:order-1 lg:min-h-[520px]"
          style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
          aria-hidden="true"
        />
        <div className="philosophy-copy order-1 max-w-xl lg:order-2" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="A welcome, considered" />
          </p>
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
            GRACE SUITES <span className="font-sans text-[8px] tracking-[0.22em] text-[#F4F0E8]/45">By MVR GRAND HOTEL</span>
          </span>
        </div>
      </section>

      <section id="suites" className="suite-story bg-[#080808] px-6 py-24 sm:px-12 lg:px-[8vw] lg:py-32" aria-labelledby="suite-story-title">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10" data-reveal>
            <div>
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="Rest, your way" />
              </p>
              <h2 id="suite-story-title" className="mt-4 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
                <BlurText text="The suites" />{' '}
                <em className="font-normal text-[#E4CC96]">collection</em>
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <p className="hidden max-w-xs text-xs leading-6 text-[#AAA398] sm:block">
                Three distinct tiers crafted around unhurried rest in Kanpur.
              </p>
              <Link
                href="/suites"
                className="inline-flex items-center gap-2 border border-[#C6A15B]/50 px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
              >
                View all suites <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7">
              <TiltedCard maxTilt={3.5} scaleOnHover={1.01} className="h-full">
                <div className="relative h-full min-h-[380px] overflow-hidden border border-[#C6A15B]/35 bg-[#120e0b] sm:min-h-[480px]">
                  {suiteStories.map((suite, idx) => (
                    <div
                      key={suite.number}
                      className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out"
                      style={{
                        backgroundImage: `url("${suite.image}")`,
                        opacity: activeSuite === idx ? 1 : 0,
                        transform: activeSuite === idx ? 'scale(1)' : 'scale(1.06)',
                      }}
                      aria-hidden={activeSuite !== idx}
                    />
                  ))}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent" aria-hidden="true" />
                  <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l border-t border-[#E4CC96]/60" />
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 border border-[#E4CC96]/35 bg-[#080808]/65 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E4CC96] backdrop-blur-sm">
                    {suiteStories[activeSuite].number} / 03
                  </span>

                  <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-10">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]">
                      {suiteStories[activeSuite].meta} · From {suiteStories[activeSuite].rate}
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-normal text-[#FFFDF8] sm:text-5xl">
                      {suiteStories[activeSuite].name}
                    </h3>
                    <p className="mt-3 max-w-md text-xs leading-6 text-[#F4F0E8]/75 sm:text-sm">
                      {suiteStories[activeSuite].description}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-6">
                      <Link
                        href={suiteStories[activeSuite].href}
                        className="inline-flex items-center gap-2 border-b border-[#C6A15B]/75 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                      >
                        Explore this suite <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href={`/booking?suite=${encodeURIComponent(suiteStories[activeSuite].name)}`}
                        className="inline-flex items-center gap-2 bg-[#C6A15B] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]"
                      >
                        Book tier
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltedCard>
            </div>

            <div className="grid gap-4 lg:col-span-5">
              {suiteStories.map((suite, idx) => {
                const isSelected = activeSuite === idx;
                return (
                  <button
                    key={suite.number}
                    type="button"
                    onMouseEnter={() => setActiveSuite(idx)}
                    onFocus={() => setActiveSuite(idx)}
                    onClick={() => setActiveSuite(idx)}
                    className="group w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]"
                  >
                    <SpotlightCard
                      spotlightColor="rgba(198, 161, 91, 0.2)"
                      className={`flex items-center gap-4 border p-4 transition-all duration-300 sm:p-5 ${
                        isSelected
                          ? 'border-[#E4CC96]/65 bg-[#16130e]'
                          : 'border-white/10 bg-[#0f0e0c] hover:border-[#C6A15B]/45'
                      }`}
                    >
                      <div
                        className="h-20 w-24 shrink-0 overflow-hidden border border-white/10 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
                        style={{ backgroundImage: `url("${suite.image}")` }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#C6A15B]">
                            {suite.number} · {suite.rate}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`h-px bg-[#E4CC96] transition-all duration-500 ${isSelected ? 'w-8 opacity-100' : 'w-0 opacity-0'}`}
                          />
                        </div>
                        <p className="mt-1.5 truncate font-heading text-2xl text-[#FFFDF8]">
                          {suite.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-[#AAA398]">{suite.meta}</p>
                      </div>
                    </SpotlightCard>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="comfort-section grid grid-cols-1 items-center gap-10 bg-[#F4F0E8] px-6 py-24 text-[#080808] md:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[9vw] lg:py-36" aria-labelledby="comfort-title">
        <div className="comfort-copy max-w-xl" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">The art of comfort</p>
          <h2 id="comfort-title" className="mt-5 font-heading text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
            <BlurText text="Made for the moments" />{' '}
            <em className="font-normal text-[#94733B]">in between.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#57534B]">
            A good stay is more than a place to sleep. It is room to slow down, thoughtful details,
            and the ease of feeling looked after.
          </p>
          <ul className="comfort-list mt-8 grid list-none gap-0 border-b border-[#080808]/15 p-0">
            {comfortMoments.map((item, idx) => {
              const isSelected = activeComfort === idx;
              return (
                <li key={item.index} className="border-t border-[#080808]/15">
                  <button
                    type="button"
                    onMouseEnter={() => setActiveComfort(idx)}
                    onFocus={() => setActiveComfort(idx)}
                    onClick={() => setActiveComfort(idx)}
                    className="group w-full py-4 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#94733B]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-4 font-heading text-lg text-[#34312C] transition-colors group-hover:text-[#080808]">
                        <span className={`font-sans text-[8px] tracking-[0.15em] transition-colors ${isSelected ? 'font-semibold text-[#94733B]' : 'text-[#94733B]/70'}`}>
                          {item.index}
                        </span>
                        {item.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-px bg-[#C6A15B] transition-all duration-500 ${isSelected ? 'w-10 opacity-100' : 'w-0 opacity-0 group-hover:w-6 group-hover:opacity-60'}`}
                      />
                    </div>
                    <p
                      className={`overflow-hidden pl-7 text-xs leading-6 text-[#57534B] transition-all duration-500 ${isSelected ? 'mt-2 max-h-20 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                    >
                      {item.note}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <TiltedCard maxTilt={5} scaleOnHover={1.01}>
          <div className="relative min-h-[360px] overflow-hidden border border-[#94733B]/25 bg-[#151515] sm:min-h-[480px]">
            {comfortMoments.map((item, idx) => (
              <div
                key={item.image}
                className="comfort-image absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-out"
                style={{
                  backgroundImage: `url("${item.image}")`,
                  opacity: activeComfort === idx ? 1 : 0,
                }}
                role="img"
                aria-hidden={activeComfort !== idx}
                aria-label={item.alt}
              />
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#080808]/80 via-[#080808]/35 to-transparent px-5 py-4 text-[#F4F0E8]">
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">
                {comfortMoments[activeComfort].index} · {comfortMoments[activeComfort].title}
              </span>
              <span className="font-sans text-[8px] tracking-[0.18em] text-[#F4F0E8]/60">0{activeComfort + 1} / 03</span>
            </div>
          </div>
        </TiltedCard>
      </section>

      <section
        className="experience-section relative grid min-h-[640px] place-items-center overflow-hidden bg-[#080808] px-5 py-24 sm:min-h-[720px] sm:px-8"
        aria-labelledby="experience-title"
      >
        <div
          className="experience-backdrop absolute inset-[-8%] z-0 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: 'url("/images/gallery/695461274.jpg")' }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 z-[1] bg-gradient-to-b from-[#080808]/80 via-[#080808]/55 to-[#080808]/85"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-[2] -translate-y-1/2 opacity-40"
        >
          <ScrollVelocity
            texts={[
              'GRACE SUITES · KANPUR · QUIET LUXURY ·',
              'BY MVR GRAND HOTEL · AN UNHURRIED STAY ·',
            ]}
            velocity={34}
            className="font-heading text-[clamp(44px,7vw,92px)] uppercase tracking-[0.06em] text-[#E4CC96]/25"
          />
        </div>
        <div className="experience-panel relative z-10 w-full max-w-2xl" data-reveal>
          <SpotlightCard
            spotlightColor="rgba(198, 161, 91, 0.22)"
            className="relative border border-[#E4CC96]/50 bg-[#080808]/78 px-7 py-12 text-center backdrop-blur-md sm:px-14 sm:py-16"
          >
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#E4CC96]/65" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#E4CC96]/65" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#E4CC96]/65" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#E4CC96]/65" />

            <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
              <ShinyText text="More than a place to stay" />
            </p>
            <h2 id="experience-title" className="mt-5 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl">
              <BlurText text="Make room for" className="justify-center" />{' '}
              <em className="font-normal text-[#E4CC96]">what matters.</em>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[13px] leading-7 text-[#F4F0E8]/75">
              Whether Kanpur is a destination or a welcome pause along the way, let your stay be the
              easy part of the journey.
            </p>
            <div className="mt-7 flex justify-center">
              <Magnet padding={32} strength={4}>
                <Link href="/contact" className="inline-flex items-center gap-3 border-b border-[#C6A15B]/75 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline transition-colors hover:text-[#E4CC96]">
                  Get in touch <ArrowUpRight aria-hidden="true" />
                </Link>
              </Magnet>
            </div>
          </SpotlightCard>
        </div>
      </section>

      <section id="gallery" className="gallery-story bg-[#151515] px-6 py-24 sm:px-12 lg:px-[8vw] lg:py-32" aria-labelledby="gallery-title">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10" data-reveal>
            <div>
              <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
                <ShinyText text="A sense of place" />
              </p>
              <h2 id="gallery-title" className="mt-4 max-w-3xl font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
                <BlurText text="The feeling of" />{' '}
                <em className="font-normal text-[#E4CC96]">Grace.</em>
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 border border-[#C6A15B]/50 px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] no-underline transition-colors hover:border-[#E4CC96] hover:bg-[#C6A15B] hover:text-[#080808]"
            >
              Explore the gallery <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {galleryFrames.map((frame, index) => (
              <Link
                key={frame.label}
                href="/gallery"
                className={`bento-gallery-tile group relative block overflow-hidden border border-[#C6A15B]/25 bg-[#0c0a08] ${frame.span}`}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  style={{ backgroundImage: `url("${frame.image}")` }}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#080808]/88 via-[#080808]/15 to-transparent transition-opacity duration-500 group-hover:opacity-90"
                  aria-hidden="true"
                />
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 font-mono text-[10px] tracking-[0.18em] text-[#E4CC96]/80">
                  0{index + 1}
                </span>
                <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-7">
                  <span className="text-[9px] uppercase tracking-[0.22em] text-[#E4CC96]">{frame.subtitle}</span>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="font-heading text-2xl text-[#FFFDF8] sm:text-3xl">{frame.label}</p>
                    <ArrowUpRight className="size-4 shrink-0 text-[#E4CC96] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="location" className="location-section relative grid min-h-[600px] grid-cols-1 items-center gap-10 overflow-hidden bg-[#080808] px-6 py-24 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-[10vw]" aria-labelledby="location-title">
        <SpotlightCard
          spotlightColor="rgba(198, 161, 91, 0.16)"
          className="location-mark relative grid min-h-[340px] place-items-center overflow-hidden border border-[#E4CC96]/25 bg-[#0C0B09] p-6 lg:min-h-[390px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(198_161_91/14%),transparent_68%)]"
          />
          <div className="absolute left-5 top-4 z-10 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]">
            <Compass className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
            <DecryptedText text="26.4499° N · 80.3319° E" />
          </div>

          <div className="relative my-6 grid size-48 place-items-center sm:size-56" aria-hidden="true">
            <span className="location-orbit-outer absolute inset-0 rounded-full border border-dashed border-[#C6A15B]/40" />
            <span className="location-orbit-inner absolute inset-6 rounded-full border border-[#E4CC96]/30 border-t-[#E4CC96]" />
            <span className="absolute inset-12 rounded-full border border-[#C6A15B]/20" />
            <span className="absolute h-20 w-20 animate-ping rounded-full bg-[#C6A15B]/10 motion-reduce:animate-none" />
            <div className="relative z-10 grid size-12 place-items-center rounded-full border border-[#E4CC96]/60 bg-[#080808] shadow-[0_0_25px_rgb(198_161_91/35%)]">
              <MapPin className="h-5 w-5 text-[#E4CC96]" />
            </div>
          </div>

          <div className="relative z-10 flex w-full flex-wrap items-center justify-center gap-2">
            {kanpurNodes.map((node, idx) => {
              const isSelected = activeNode === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setActiveNode(idx)}
                  onFocus={() => setActiveNode(idx)}
                  onClick={() => setActiveNode(idx)}
                  className={`border px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] transition-colors ${isSelected
                      ? 'border-[#E4CC96] bg-[#C6A15B]/20 text-[#F4F0E8]'
                      : 'border-[#C6A15B]/25 bg-[#080808]/75 text-[#AAA398] hover:border-[#C6A15B]/60 hover:text-[#F4F0E8]'
                    }`}
                >
                  {node.label} · {node.time}
                </button>
              );
            })}
          </div>
          <p className="relative z-10 mt-3 text-center text-[11px] text-[#F4F0E8]/70">
            {kanpurNodes[activeNode].detail}
          </p>
        </SpotlightCard>

        <div className="location-copy max-w-xl" data-reveal>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#E4CC96]">
            <ShinyText text="A city worth discovering" />
          </p>
          <h2 id="location-title" className="mt-5 font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl">
            <BlurText text="A gracious welcome" />{' '}
            <em className="font-normal text-[#E4CC96]">in Kanpur.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-8 text-[#F4F0E8]/70">
            Make GRACE SUITES your starting point for time well spent in the city—with effortless airport, rail, and city-center access.
          </p>
          <div className="mt-7">
            <Magnet padding={30} strength={4}>
              <a
                className="inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#F4F0E8] no-underline hover:text-[#E4CC96]"
                href="https://www.google.com/maps/search/?api=1&query=GRACE+SUITES+by+MVR+Kanpur"
                target="_blank"
                rel="noreferrer"
              >
                Search GRACE SUITES on Maps <ArrowUpRight aria-hidden="true" />
              </a>
            </Magnet>
          </div>
        </div>
        <div className="location-caption absolute bottom-5 right-6 text-[8px] uppercase tracking-[0.18em] text-[#F4F0E8]/40 sm:right-12 lg:right-[10vw]">
          {SITE_CONFIG.location} <span className="px-2 text-[#C6A15B]">·</span> India
        </div>
      </section>

      <section className="booking-close relative flex min-h-[560px] flex-col items-center justify-center overflow-hidden bg-[#F4F0E8] px-6 pt-24 pb-20 text-center text-[#080808]" aria-labelledby="booking-close-title">
        <div
          aria-hidden="true"
          className="booking-vignette-left pointer-events-none absolute left-8 top-14 hidden h-56 w-40 overflow-hidden border border-[#94733B]/30 shadow-lg lg:block"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/gallery/room3.jpg")' }}
          />
        </div>
        <div
          aria-hidden="true"
          className="booking-vignette-right pointer-events-none absolute bottom-20 right-8 hidden h-56 w-40 overflow-hidden border border-[#94733B]/30 shadow-lg lg:block"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/gallery/room8.jpg")' }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div aria-hidden="true" className="mb-6 grid size-16 place-items-center">
            <svg viewBox="0 0 100 100" className="booking-crest size-16 text-[#94733B]">
              <defs>
                <path
                  id="graceSealPath"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text fill="currentColor" fontSize="9.2" letterSpacing="3.4">
                <textPath href="#graceSealPath">GRACE SUITES · BY MVR GRAND HOTEL ·</textPath>
              </text>
            </svg>
          </div>
          <p className="section-eyebrow text-[9px] uppercase tracking-[0.28em] text-[#94733B]">Your time begins here</p>
          <h2 id="booking-close-title" className="mt-5 max-w-4xl font-heading text-5xl font-normal leading-none tracking-tight sm:text-6xl lg:text-7xl">
            <BlurText text="Your exceptional stay" className="justify-center" />{' '}
            <em className="font-normal text-[#94733B]">starts with a hello.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[13px] leading-7 text-[#57534B]">
            Tell us what brings you to Kanpur. We’ll be glad to help you plan your stay.
          </p>
          <div className="booking-close-actions mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
            <Magnet padding={36} strength={5}>
              <Link href="/booking" className="gold-button inline-flex min-h-12 items-center gap-3 bg-[#C6A15B] px-6 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline transition-colors hover:bg-[#E4CC96]">
                Book your stay <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Magnet>
            <Link href="/contact" className="text-link inline-flex items-center gap-3 border-b border-[#C6A15B]/65 pb-2 text-[9px] uppercase tracking-[0.16em] text-[#080808] no-underline hover:text-[#94733B]">
              Make an enquiry <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div aria-hidden="true" className="mt-16 w-full border-t border-[#94733B]/15 pt-5 opacity-70">
          <ScrollVelocity
            texts={['RESERVE DIRECT · BEST RATE GUARANTEED · KANPUR · GRACE SUITES BY MVR GRAND HOTEL ·']}
            velocity={28}
            className="text-[10px] uppercase tracking-[0.26em] text-[#94733B]"
          />
        </div>
      </section>
    </div>
  );
}
