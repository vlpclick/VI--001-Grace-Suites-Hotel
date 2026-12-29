'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/motion';

export interface CircularGalleryItem {
  src: string;
  title: string;
}

function createRoundedCardTexture(
  img: HTMLImageElement,
  title: string,
): THREE.CanvasTexture {
  const width = 640;
  const height = 460;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#120e0b';
    ctx.fillRect(0, 0, width, height);

    const imgRatio = img.width / Math.max(1, img.height);
    const boxRatio = width / height;
    let drawW = width;
    let drawH = height;
    let dx = 0;
    let dy = 0;

    if (imgRatio > boxRatio) {
      drawH = height;
      drawW = height * imgRatio;
      dx = (width - drawW) / 2;
    } else {
      drawW = width;
      drawH = width / imgRatio;
      dy = (height - drawH) / 2;
    }
    ctx.drawImage(img, dx, dy, drawW, drawH);

    const grad = ctx.createLinearGradient(0, height * 0.55, 0, height);
    grad.addColorStop(0, 'rgba(8, 8, 8, 0)');
    grad.addColorStop(1, 'rgba(8, 8, 8, 0.86)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);

    ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, width - 3, height - 3);

    ctx.fillStyle = '#F4F0E8';
    ctx.font = '500 22px Georgia, serif';
    ctx.fillText(title, 26, height - 26);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function CircularGallery({ items }: { items: CircularGalleryItem[] }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || items.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    camera.position.z = 11.5;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'h-full w-full block cursor-grab active:cursor-grabbing touch-pan-y';
    host.appendChild(renderer.domElement);

    const cardWidth = 3.5;
    const cardHeight = 2.55;
    const gap = 0.7;
    const stride = cardWidth + gap;
    const totalWidth = stride * items.length;
    const bendRadius = 15;

    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 16, 1);
    const meshes: { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; texture?: THREE.CanvasTexture; baseOffset: number }[] = [];
    let disposed = false;

    items.forEach((item, index) => {
      const material = new THREE.MeshBasicMaterial({ color: 0x201a14 });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      const entry: (typeof meshes)[number] = {
        mesh,
        material,
        baseOffset: index * stride,
      };
      meshes.push(entry);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const tex = createRoundedCardTexture(img, item.title);
        entry.texture = tex;
        material.color.setHex(0xffffff);
        material.map = tex;
        material.needsUpdate = true;
      };
      img.src = item.src;
    });

    let scroll = 0;
    let targetScroll = 0;
    let isDragging = false;
    let startX = 0;
    let startScroll = 0;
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
      isDragging = true;
      startX = event.clientX;
      startScroll = targetScroll;
      dom.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      targetScroll = startScroll + (startX - event.clientX) * 0.014;
    };
    const onPointerUp = (event: PointerEvent) => {
      isDragging = false;
      if (dom.hasPointerCapture(event.pointerId)) {
        dom.releasePointerCapture(event.pointerId);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      if (!isDragging && !reduced) {
        targetScroll += 0.008;
      }

      scroll += (targetScroll - scroll) * 0.08;

      for (const item of meshes) {
        let x = ((item.baseOffset - scroll) % totalWidth + totalWidth) % totalWidth;
        if (x > totalWidth / 2) x -= totalWidth;

        const angle = x / bendRadius;
        item.mesh.position.x = Math.sin(angle) * bendRadius;
        item.mesh.position.z = (Math.cos(angle) - 1) * bendRadius;
        item.mesh.rotation.y = -angle;
        item.mesh.visible = Math.abs(x) < totalWidth * 0.45;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      geometry.dispose();
      meshes.forEach((m) => {
        m.texture?.dispose();
        m.material.dispose();
      });
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [items]);

  return (
    <div className="relative h-[320px] w-full overflow-hidden border-y border-primary/25 bg-[#080808] sm:h-[390px]">
      <div ref={hostRef} className="h-full w-full" />
      <p className="pointer-events-none absolute right-6 bottom-3 text-[10px] uppercase tracking-[0.2em] text-[#E4CC96]/70">
        Drag curved strip to browse
      </p>
    </div>
  );
}
