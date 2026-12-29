'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/motion';

function createKeyCardTexture(side: 'front' | 'back'): THREE.CanvasTexture {
  const width = 1024;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#16120d');
    bg.addColorStop(0.45, '#261e13');
    bg.addColorStop(0.7, '#19140e');
    bg.addColorStop(1, '#0e0b08');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal gold metallic sheen
    const sheen = ctx.createLinearGradient(0, height, width, 0);
    sheen.addColorStop(0, 'rgba(198, 161, 91, 0)');
    sheen.addColorStop(0.48, 'rgba(228, 204, 150, 0.16)');
    sheen.addColorStop(0.54, 'rgba(255, 245, 214, 0.24)');
    sheen.addColorStop(0.62, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    // Outer & inner hairline gold borders
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.8)';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    ctx.strokeStyle = 'rgba(228, 204, 150, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    if (side === 'front') {
      // Gold chip detail
      const chipGrad = ctx.createLinearGradient(88, 210, 208, 300);
      chipGrad.addColorStop(0, '#C6A15B');
      chipGrad.addColorStop(0.5, '#F0D99D');
      chipGrad.addColorStop(1, '#9E7A3E');
      ctx.fillStyle = chipGrad;
      ctx.fillRect(88, 220, 114, 84);
      ctx.strokeStyle = 'rgba(8, 8, 8, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(88, 220, 114, 84);
      ctx.beginPath();
      ctx.moveTo(88, 262);
      ctx.lineTo(202, 262);
      ctx.moveTo(145, 220);
      ctx.lineTo(145, 304);
      ctx.stroke();

      // Hotel crest & wordmark
      ctx.fillStyle = '#E4CC96';
      ctx.font = '600 22px monospace';
      ctx.fillText('SUITE KEY · BY MVR', 88, 112);

      ctx.fillStyle = '#FFFDF8';
      ctx.font = '400 72px Georgia, serif';
      ctx.fillText('GRACE SUITES', 88, 430);

      ctx.fillStyle = '#C6A15B';
      ctx.font = '500 22px monospace';
      ctx.fillText('KANPUR · UTTAR PRADESH', 88, 520);
    } else {
      // Magnetic strip & concierge note
      ctx.fillStyle = '#090807';
      ctx.fillRect(20, 110, width - 40, 96);

      ctx.fillStyle = '#E4CC96';
      ctx.font = '400 44px Georgia, serif';
      ctx.fillText('Private Suite Access', 88, 340);

      ctx.fillStyle = 'rgba(244, 240, 232, 0.72)';
      ctx.font = '400 24px Georgia, serif';
      ctx.fillText('Check-in 1:00 PM · Check-out 11:00 AM', 88, 415);

      ctx.fillStyle = '#C6A15B';
      ctx.font = '500 20px monospace';
      ctx.fillText('GRACESUITES.COM · +91 KANPUR', 88, 520);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function KeyCard3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 50);
    camera.position.set(0, 0.1, 5.4);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'h-full w-full block cursor-grab active:cursor-grabbing touch-pan-y';
    host.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff4d6, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe6b0, 1.65);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc6a15b, 2.2, 12);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const frontTex = createKeyCardTexture('front');
    const backTex = createKeyCardTexture('back');

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xc6a15b,
      metalness: 0.85,
      roughness: 0.25,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      metalness: 0.55,
      roughness: 0.32,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      metalness: 0.55,
      roughness: 0.32,
    });

    const geometry = new THREE.BoxGeometry(3.2, 2.0, 0.06);
    const card = new THREE.Mesh(geometry, [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontMat,
      backMat,
    ]);
    scene.add(card);

    let dragging = false;
    let startX = 0;
    let targetRotY = -0.25;
    let targetRotX = 0.08;
    let isVisible = true;
    let rafId = 0;
    const reduced = prefersReducedMotion();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    const dom = renderer.domElement;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      startX = event.clientX;
      dom.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      if (dragging) {
        const dx = event.clientX - startX;
        startX = event.clientX;
        targetRotY += dx * 0.014;
      } else if (!reduced) {
        targetRotX = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * -0.26;
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      dragging = false;
      if (dom.hasPointerCapture(event.pointerId)) {
        dom.releasePointerCapture(event.pointerId);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const t = clock.getElapsedTime();
      if (!dragging && !reduced) {
        targetRotY += 0.0055;
      }
      card.rotation.y += (targetRotY - card.rotation.y) * 0.08;
      card.rotation.x += (targetRotX - card.rotation.x) * 0.08;
      card.position.y = reduced ? 0 : Math.sin(t * 1.4) * 0.07;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      geometry.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, []);

  if (failed) {
    return (
      <div className="flex h-36 w-60 flex-col justify-between border border-[#C6A15B]/60 bg-[#14110e] p-4">
        <span className="font-mono text-[9px] tracking-[0.22em] text-[#E4CC96]">SUITE KEY · BY MVR</span>
        <span className="font-heading text-xl text-[#FFFDF8]">GRACE SUITES</span>
      </div>
    );
  }

  return (
    <div className="relative h-48 w-full max-w-[320px]">
      <div ref={hostRef} aria-label="Interactive 3D gold Grace Suites key card" className="h-full w-full" />
      <span className="pointer-events-none absolute bottom-1 left-0 text-[9px] uppercase tracking-[0.2em] text-[#E4CC96]/65">
        Drag to turn suite key
      </span>
    </div>
  );
}
