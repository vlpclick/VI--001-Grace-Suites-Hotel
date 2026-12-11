'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { STATEMENT, STORY_PARAGRAPHS, serif } from './about-data';
import { cn } from '@/lib/utils';

function Word({
  word,
  range,
  progress,
  reduce,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <motion.span aria-hidden style={reduce ? undefined : { opacity }} className="mr-[0.25em] inline-block">
      {word}
    </motion.span>
  );
}

/** The statement is read aloud by scrolling: each word brightens as you reach it. */
export function AboutStory() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 50%'] });
  const words = STATEMENT.split(' ');

  return (
    <section className="bg-card px-[6vw] py-[clamp(88px,11vw,160px)]">
      <div className="mx-auto max-w-5xl">
        <p
          ref={ref}
          aria-label={STATEMENT}
          className={cn(serif, 'max-w-[26ch] text-[clamp(30px,4.4vw,56px)] leading-[1.18] tracking-tight md:max-w-[30ch]')}
        >
          {words.map((w, i) => {
            const start = (i / words.length) * 0.85;
            return (
              <Word key={`${w}-${i}`} word={w} range={[start, Math.min(1, start + 0.12)]} progress={scrollYProgress} reduce={reduce} />
            );
          })}
        </p>

        <div className="mt-16 grid gap-8 md:ml-auto md:max-w-3xl md:grid-cols-2 md:gap-12">
          {STORY_PARAGRAPHS.map((p) => (
            <p key={p} className="text-[15px] leading-7 text-muted-foreground">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
