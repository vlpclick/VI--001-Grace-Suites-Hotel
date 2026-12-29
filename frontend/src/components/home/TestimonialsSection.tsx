'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from '@/components/effects/Magnet';
import { scrollWithLenis } from '@/components/layout/SmoothScroll';
import { prefersReducedMotion, useReducedMotionFlag } from '@/lib/motion';
import type { LanternCameraState } from './LanternScene3D';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const LanternScene3D = dynamic(
  () => import('./LanternScene3D').then((mod) => mod.LanternScene3D),
  { ssr: false, loading: () => null },
);

const testimonials = [
  {
    id: 'Clara',
    quote: '“Quiet, beautiful room and the staff remembered our names. The garden view is lovely.”',
    name: 'Clara V.',
    source: 'Google review',
    photo:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80',
  },
  {
    id: 'Ananya',
    quote: '“Breakfast was excellent and airport pick-up was on time.”',
    name: 'Ananya R.',
    source: 'Guest feedback',
    photo:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&h=160&q=80',
  },
  {
    id: 'Sophie',
    quote: '“A calm place in a busy city. Would stay again.”',
    name: 'Sophie L.',
    source: 'Google review',
    photo:
      'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=160&h=160&q=80',
  },
] as const;

const STORY_LABELS = ['Introduction', 'Clara', 'Ananya', 'Sophie', 'Book'] as const;

const CAMERA_KEYFRAMES: Array<Partial<LanternCameraState>> = [
  { x: 14, z: 34, a: 0.08, b: 0.08, c: 0.08 },
  { x: 0, z: 12, a: 1 },
  { x: 14, z: 12, b: 1 },
  { x: 28, z: 12, c: 1 },
  { x: 14, z: 34, a: 1, b: 1, c: 1 },
];

export function TestimonialsSection() {
  const reducedMotion = useReducedMotionFlag();
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const cameraStateRef = useRef<LanternCameraState>({
    x: 14,
    z: 34,
    a: 0.08,
    b: 0.08,
    c: 0.08,
  });

  const [activeDot, setActiveDot] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '250px 0px' },
    );
    observer.observe(track);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.lantern-panel', track);
      if (panels.length < 5) return;

      gsap.set(panels.slice(1), { autoAlpha: 0 });
      gsap.set(panels[0], { autoAlpha: 1, y: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextDot = Math.round(self.progress * 4);
            setActiveDot((prev) => (prev === nextDot ? prev : nextDot));
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      for (let i = 1; i < panels.length; i++) {
        const at = i - 1;
        tl.to(panels[i - 1], { autoAlpha: 0, y: -60, duration: 0.35 }, at)
          .to(
            cameraStateRef.current,
            { ...CAMERA_KEYFRAMES[i], duration: 1, ease: 'power2.inOut' },
            at,
          )
          .fromTo(
            panels[i],
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.3 },
            at + 0.55,
          );

        const words = panels[i].querySelectorAll('.lantern-word');
        if (words.length) {
          tl.from(
            words,
            {
              opacity: 0,
              y: 24,
              rotation: 5,
              duration: 0.2,
              stagger: 0.25 / words.length,
            },
            at + 0.55,
          );
        }
      }

      const heading = track.querySelector('.lantern-intro-heading');
      if (heading) {
        gsap.from(heading, {
          y: 44,
          opacity: 0,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: track,
            start: 'top 78%',
            once: true,
          },
        });
      }
    }, track);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const scrollToStory = (index: number) => {
    const trigger = triggerRef.current;
    if (trigger) {
      const targetY = trigger.start + ((trigger.end - trigger.start) * index) / 4;
      scrollWithLenis(targetY, 1.5);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const maxScroll = Math.max(track.offsetHeight - window.innerHeight, 0);
    scrollWithLenis(top + (maxScroll * index) / 4, 1.5);
  };

  if (reducedMotion) {
    return (
      <section
        id="testimonials"
        aria-labelledby="testimonials-title"
        className="relative z-10 isolate bg-[#F4F0E9] px-[7vw] py-20 text-[#17130D]"
      >
        <div className="mx-auto max-w-4xl">
          <div className="mb-16">
            <h2
              id="testimonials-title"
              className="font-heading text-5xl font-normal leading-[0.95] tracking-tight sm:text-6xl"
            >
              Little moments.
              <em className="block font-normal text-[#93743C]">Lasting impressions.</em>
            </h2>
            <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-[#6F685D]">
              Scroll to light a lantern for each guest’s story. Portraits are illustrative.
            </p>
          </div>

          <div className="grid gap-16">
            {testimonials.map((t) => (
              <div key={t.name}>
                <blockquote className="font-heading text-3xl leading-[1.15] text-[#17130D] sm:text-4xl">
                  {t.quote}
                </blockquote>
                <div className="mt-6 flex items-center gap-3.5">
                  <img
                    src={t.photo}
                    alt={`${t.name} illustrative portrait`}
                    className="size-14 rounded-full border border-[#93743C] object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#17130D]">{t.name}</p>
                    <p className="text-xs text-[#6F685D]">
                      {t.source} <span className="ml-2 text-[#93743C]">★★★★★</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-20">
            <h3 className="font-heading text-4xl font-normal leading-[0.98] text-[#17130D] sm:text-5xl">
              Now leave a light of your own.
            </h3>
            <Link
              href="/booking"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#17130D] px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white no-underline transition-colors hover:bg-[#93743C]"
            >
              Make your own memories
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="relative z-10 isolate bg-[#F4F0E9] text-[#17130D]"
    >
      <div ref={trackRef} className="relative h-[500vh]">
        <div
          className="sticky top-0 h-[100svh] overflow-hidden"
          style={{
            background: 'radial-gradient(70% 70% at 50% 0, #EEE4D1, #F4F0E9)',
          }}
        >
          <LanternScene3D stateRef={cameraStateRef} active={inView} />

          {/* Story 0: Intro */}
          <div className="lantern-panel pointer-events-none absolute left-[7vw] max-md:bottom-[6vh] max-md:top-auto md:top-1/2 md:[translate:0_-50%] w-[min(560px,86vw)]">
            <div className="lantern-intro-heading">
              <p className="mb-3 text-[10px] uppercase tracking-[0.26em] text-[#93743C]">
                As told by our guests
              </p>
              <h2
                id="testimonials-title"
                className="font-heading text-[clamp(44px,6.8vw,96px)] font-normal leading-[0.95] tracking-tight text-[#17130D]"
              >
                Little moments.
                <em className="block font-normal text-[#93743C]">Lasting impressions.</em>
              </h2>
              <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-[#6F685D]">
                Scroll to light a lantern for each guest’s story. Portraits are illustrative.
              </p>
            </div>
          </div>

          {/* Stories 1..3: Guest reviews word-by-word */}
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="lantern-panel pointer-events-none absolute left-[7vw] max-md:bottom-[6vh] max-md:top-auto md:top-1/2 md:[translate:0_-50%] w-[min(560px,86vw)]"
              style={{ opacity: 0, visibility: 'hidden' }}
            >
              <blockquote className="font-heading text-[clamp(30px,4vw,56px)] font-normal leading-[1.12] text-[#17130D]">
                {t.quote.split(' ').map((word, wordIdx) => (
                  <span key={`${t.id}-${wordIdx}`} className="lantern-word mr-[0.24em] inline-block">
                    {word}
                  </span>
                ))}
              </blockquote>
              <div className="mt-8 flex items-center gap-3.5">
                <img
                  src={t.photo}
                  alt={`${t.name} illustrative portrait`}
                  className="size-14 shrink-0 rounded-full border border-[#93743C] object-cover"
                />
                <div>
                  <p className="text-[15px] font-normal text-[#17130D]">{t.name}</p>
                  <p className="text-xs text-[#6F685D]">
                    {t.source}{' '}
                    <span className="ml-2 text-[#93743C]" aria-label="5 out of 5 stars">
                      ★★★★★
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Story 4: Final CTA */}
          <div
            className="lantern-panel absolute left-[7vw] max-md:bottom-[6vh] max-md:top-auto md:top-1/2 md:[translate:0_-50%] w-[min(560px,86vw)]"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            <h2 className="font-heading text-[clamp(44px,6.8vw,96px)] font-normal leading-[0.95] tracking-tight text-[#17130D]">
              Now leave a light of your own.
            </h2>
            <div className="mt-8 inline-block">
              <Magnet padding={32} strength={4}>
                <Link
                  href="/booking"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#17130D] px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white no-underline transition-colors hover:bg-[#93743C] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#93743C]"
                >
                  Make your own memories
                  <ArrowUpRight
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Magnet>
            </div>
          </div>

          {/* Right-edge story progress dots */}
          <nav
            aria-label="Stories"
            className="absolute right-4 top-[30%] z-10 grid gap-1.5 md:top-1/2 md:-translate-y-1/2"
          >
            {STORY_LABELS.map((label, idx) => {
              const isCurrent = activeDot === idx;
              return (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => scrollToStory(idx)}
                  className="size-6 cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93743C]"
                  style={{
                    background: isCurrent
                      ? 'radial-gradient(circle, #93743C 7px, transparent 8px)'
                      : 'radial-gradient(circle, #6F685D 4px, transparent 5px)',
                  }}
                />
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
