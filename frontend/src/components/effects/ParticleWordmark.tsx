'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotionFlag } from '@/lib/motion';

interface Particle {
  x: number;
  y: number;
  hx: number;
  hy: number;
  vx: number;
  vy: number;
  size: number;
  jitterX: number;
  jitterY: number;
  isGold: boolean;
  energy: number;
}

/**
 * Interactive particle wordmark rendering "Grace Suıtes" with its signature
 * antique-gold square dot. Hovering or dragging scatters particles like fine
 * gold dust before they drift smoothly back into their original letterforms.
 */
export function ParticleWordmark() {
  const reducedMotion = useReducedMotionFlag();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Particle[] = [];
    let cssW = 0;
    let cssH = 0;
    let fontSize = 120;
    let rafId = 0;
    let isVisible = false;
    let isRunning = false;
    let dpr = 1;
    let resizeTimer = 0;
    let disposed = false;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      speed: 0,
      active: false,
    };

    const getFontFamily = () => {
      const style = getComputedStyle(wrapper);
      return style.fontFamily || 'Georgia, "Times New Roman", serif';
    };

    const buildParticles = () => {
      const rect = wrapper.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const vw = window.innerWidth || width;
      fontSize = Math.max(48, Math.min(vw * 0.142, 206));

      const off = document.createElement('canvas');
      off.width = width;
      off.height = Math.max(120, Math.round(fontSize * 1.4));
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      const fontFamily = getFontFamily();

      const prefix = 'Grace Su';
      const dotless = 'ı';
      const fullText = 'Grace Suıtes';

      const ctxWithSpacing = octx as CanvasRenderingContext2D & { letterSpacing?: string };
      octx.textBaseline = 'alphabetic';
      octx.textAlign = 'center';

      // Ensure full wordmark always fits inside the container width (e.g. 320px-375px phones)
      const measureWidth = (size: number) => {
        octx.font = `400 ${size}px ${fontFamily}`;
        if ('letterSpacing' in ctxWithSpacing) {
          ctxWithSpacing.letterSpacing = `${-0.025 * size}px`;
        }
        return octx.measureText(fullText).width;
      };

      const maxTextWidth = width * 0.96;
      const measured = measureWidth(fontSize);
      if (measured > maxTextWidth && measured > 0) {
        fontSize = Math.max(32, Math.floor((fontSize * maxTextWidth) / measured));
      }

      // Keep top headroom so scattered particles float cleanly upward without clipping
      const topPad = Math.round(fontSize * 0.34);
      const bottomPad = Math.round(fontSize * 0.08);
      const textHeight = Math.round(fontSize * 0.92);
      const height = topPad + textHeight + bottomPad;

      cssW = width;
      cssH = height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      off.width = width;
      off.height = height;
      octx.clearRect(0, 0, width, height);
      octx.font = `400 ${fontSize}px ${fontFamily}`;
      octx.textBaseline = 'alphabetic';
      octx.textAlign = 'center';
      if ('letterSpacing' in ctxWithSpacing) {
        ctxWithSpacing.letterSpacing = `${-0.025 * fontSize}px`;
      }

      const baselineY = topPad + fontSize * 0.78;
      const centerX = width / 2;

      // Sample letterforms onto red channel marker
      octx.fillStyle = '#ffffff';
      octx.fillText(fullText, centerX, baselineY);

      // Compute exact square-dot placement over the dotless ı
      const fullMetrics = octx.measureText(fullText);
      const prefixMetrics = octx.measureText(prefix);
      const dotlessMetrics = octx.measureText(dotless);
      const dotSize = Math.max(5, fontSize * 0.14);
      const dotX =
        centerX - fullMetrics.width / 2 + prefixMetrics.width + dotlessMetrics.width / 2;
      const stemAscent = dotlessMetrics.actualBoundingBoxAscent || fontSize * 0.48;
      const dotY = baselineY - stemAscent - dotSize * 1.3;

      // Paint gold marker square on green/blue distinction (#c6a15b)
      octx.fillStyle = '#c6a15b';
      octx.fillRect(Math.round(dotX - dotSize / 2), Math.round(dotY), Math.round(dotSize), Math.round(dotSize));

      const imgData = octx.getImageData(0, 0, width, height).data;

      // Adaptive grid density keeps letters crisp while holding steady 60fps
      const step = fontSize < 80 ? 2 : fontSize < 140 ? 2.5 : 3;
      const baseSize = Math.max(0.85, step * 0.44);
      const next: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        const sy = Math.min(height - 1, Math.round(y));
        for (let x = 0; x < width; x += step) {
          const sx = Math.min(width - 1, Math.round(x));
          const idx = (sy * width + sx) * 4;
          const a = imgData[idx + 3];
          if (a < 105) continue;

          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          // Gold square pixels have noticeably lower blue than pure white letter pixels
          const isGold = b < 170 && r > 140 && g > 120;

          const jitterX = (Math.random() - 0.5) * 0.9;
          const jitterY = (Math.random() - 0.5) * 0.9;
          const hx = x;
          const hy = y;
          const angle = Math.random() * Math.PI * 2;

          next.push({
            x: hx,
            y: hy,
            hx,
            hy,
            vx: 0,
            vy: 0,
            size: isGold ? baseSize * 1.08 : baseSize * (0.86 + Math.random() * 0.28),
            jitterX: Math.cos(angle) * (0.65 + Math.random() * 0.65) + jitterX * 0.2,
            jitterY: Math.sin(angle) * (0.65 + Math.random() * 0.65) + jitterY * 0.2,
            isGold,
            energy: 0,
          });
        }
      }

      particles = next;
      drawFrame();
    };

    const drawFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Batch resting letterform particles for low canvas overhead
      ctx.fillStyle = 'rgba(244, 240, 232, 0.26)';
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isGold || p.energy > 0.04) continue;
        ctx.rect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
      ctx.fill();

      // Batch resting gold dot particles
      ctx.fillStyle = 'rgba(198, 161, 91, 0.92)';
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p.isGold || p.energy > 0.04) continue;
        ctx.rect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
      ctx.fill();

      // Draw active/scattered particles with warm antique-gold shimmer
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.energy <= 0.04) continue;
        const e = Math.min(1, p.energy);
        const s = p.size * (1 + e * 0.35);
        if (p.isGold) {
          ctx.fillStyle = `rgba(228, 204, 150, ${0.9 + e * 0.1})`;
        } else {
          const r = Math.round(244 + (228 - 244) * e);
          const g = Math.round(240 + (204 - 240) * e);
          const b = Math.round(232 + (150 - 232) * e);
          const alpha = 0.26 + e * 0.62;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        }
        ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
      }
    };

    const tick = () => {
      if (disposed || !isVisible) {
        isRunning = false;
        return;
      }

      const radius = Math.max(58, fontSize * 0.56);
      const radiusSq = radius * radius;
      const returnSpring = 0.028;
      const damping = 0.87;
      const pointerBoost = Math.min(1.6, 0.55 + pointer.speed * 0.035);
      let anyMoving = false;

      pointer.speed *= 0.82;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 3.8 * pointerBoost;
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx += (nx + p.jitterX * 0.45) * force;
            p.vy += (ny + p.jitterY * 0.45) * force;
            p.energy = Math.min(1, p.energy + (1 - dist / radius) * 0.55);
          }
        }

        // Smooth elastic pull back to original letterform position
        const hx = p.hx - p.x;
        const hy = p.hy - p.y;
        p.vx += hx * returnSpring;
        p.vy += hy * returnSpring;
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;
        p.energy *= 0.945;

        if (
          Math.abs(hx) > 0.12 ||
          Math.abs(hy) > 0.12 ||
          Math.abs(p.vx) > 0.05 ||
          Math.abs(p.vy) > 0.05 ||
          p.energy > 0.03
        ) {
          anyMoving = true;
        } else {
          p.x = p.hx;
          p.y = p.hy;
          p.vx = 0;
          p.vy = 0;
          p.energy = 0;
        }
      }

      drawFrame();

      if (anyMoving || pointer.active) {
        rafId = requestAnimationFrame(tick);
      } else {
        isRunning = false;
      }
    };

    const wake = () => {
      if (isRunning || !isVisible || disposed) return;
      isRunning = true;
      rafId = requestAnimationFrame(tick);
    };

    const updatePointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nextX = e.clientX - rect.left;
      const nextY = e.clientY - rect.top;
      if (pointer.active) {
        const vx = nextX - pointer.prevX;
        const vy = nextY - pointer.prevY;
        pointer.speed = Math.min(48, Math.hypot(vx, vy));
      } else {
        pointer.speed = 10;
      }
      pointer.prevX = nextX;
      pointer.prevY = nextY;
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.active = true;
      wake();
    };

    const clearPointer = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.speed = 0;
    };

    canvas.addEventListener('pointermove', updatePointer, { passive: true });
    canvas.addEventListener('pointerdown', updatePointer, { passive: true });
    canvas.addEventListener('pointerleave', clearPointer);
    canvas.addEventListener('pointerup', clearPointer);
    canvas.addEventListener('pointercancel', clearPointer);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) wake();
      },
      { rootMargin: '80px 0px' },
    );
    visibilityObserver.observe(wrapper);

    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) buildParticles();
      }, 120);
    });
    resizeObserver.observe(wrapper);

    buildParticles();
    document.fonts?.ready.then(() => {
      if (!disposed) buildParticles();
    }).catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', updatePointer);
      canvas.removeEventListener('pointerdown', updatePointer);
      canvas.removeEventListener('pointerleave', clearPointer);
      canvas.removeEventListener('pointerup', clearPointer);
      canvas.removeEventListener('pointercancel', clearPointer);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto mt-6 max-w-[1300px] select-none overflow-hidden text-center"
      >
        <p className="m-0 -mb-[0.12em] whitespace-nowrap font-heading text-[clamp(48px,14.2vw,206px)] font-normal leading-[0.84] tracking-[-0.025em] text-[#F4F0E8]/[0.13]">
          Grace Su
          <span className="relative inline-block">
            ı
            <span className="absolute left-1/2 top-[0.12em] size-[0.14em] -translate-x-1/2 bg-[#C6A15B]" />
          </span>
          tes
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="mx-auto -mt-2 max-w-[1300px] select-none overflow-hidden font-heading text-center sm:-mt-4"
    >
      <canvas
        ref={canvasRef}
        className="block w-full cursor-crosshair touch-pan-y"
      />
    </div>
  );
}
