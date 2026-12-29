'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotionFlag } from '@/lib/motion';

interface DecryptedTextProps {
  text: string;
  className?: string;
  speed?: number;
  maxIterations?: number;
  characters?: string;
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789°·';

export function DecryptedText({
  text,
  className = '',
  speed = 40,
  maxIterations = 10,
  characters = DEFAULT_CHARS,
}: DecryptedTextProps) {
  const reducedMotion = useReducedMotionFlag();
  const hostRef = useRef<HTMLSpanElement>(null);
  const intervalRef = useRef<number | null>(null);
  const [displayText, setDisplayText] = useState(text);
  const hasPlayedRef = useRef(false);

  const runScramble = useCallback(() => {
    if (reducedMotion) {
      setDisplayText(text);
      return;
    }

    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }

    let step = 0;
    const totalSteps = text.length + maxIterations;

    intervalRef.current = window.setInterval(() => {
      step += 1;
      const revealedCount = Math.max(0, step - Math.floor(maxIterations * 0.4));

      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ' || char === '·') return char;
          if (index < revealedCount) return char;
          return characters[Math.floor(Math.random() * characters.length)];
        })
        .join('');

      setDisplayText(next);

      if (step >= totalSteps) {
        if (intervalRef.current !== null) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setDisplayText(text);
      }
    }, speed);
  }, [characters, maxIterations, reducedMotion, speed, text]);

  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          runScramble();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [reducedMotion, runScramble]);

  return (
    <span
      ref={hostRef}
      onMouseEnter={runScramble}
      className={className}
    >
      {displayText}
    </span>
  );
}
