'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/motion';

export interface HouseStageItem {
  label: string;
  caption: string;
  image: string;
}

function createFramedCardTexture(
  img: HTMLImageElement,
  index: number,
  label: string,
): THREE.CanvasTexture {
  const width = 768;
  const height = 960;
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

    // Subtle dark gradient at top & bottom for editorial legibility
    const topGrad = ctx.createLinearGradient(0, 0, 0, 160);
    topGrad.addColorStop(0, 'rgba(8, 8, 8, 0.58)');
    topGrad.addColorStop(1, 'rgba(8, 8, 8, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, 160);

    const bottomGrad = ctx.createLinearGradient(0, height * 0.58, 0, height);
    bottomGrad.addColorStop(0, 'rgba(8, 8, 8, 0)');
    bottomGrad.addColorStop(1, 'rgba(8, 8, 8, 0.88)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, height * 0.58, width, height * 0.42);

    // Thin luxury gold border
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, width - 4, height - 4);

    // Index badge & serif title
    ctx.fillStyle = '#E4CC96';
    ctx.font = '600 24px monospace';
    ctx.fillText(`0${index + 1}`, 34, 52);

    ctx.fillStyle = '#FFFDF8';
    ctx.font = '400 44px Georgia, serif';
    ctx.fillText(label, 34, height - 44);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createDustTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(228, 204, 150, 0.95)');
    grad.addColorStop(0.5, 'rgba(198, 161, 91, 0.35)');
    grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function AboutHouseStage({
  items,
  activeIndex,
  onSelect,
}: {
  items: HouseStageItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const stateRef = useRef({
    activeIndex,
    currentAngle: 0,
    targetAngle: 0,
    pointerX: 0,
    pointerY: 0,
    dragging: false,
    dragMoved: false,
    startX: 0,
    startAngle: 0,
  });

  useEffect(() => {
    const step = (Math.PI * 2) / Math.max(1, items.length);
    const target = -activeIndex * step;
    // Take shortest angular path around the carousel
    const current = stateRef.current.targetAngle;
    let delta = ((target - current) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    if (Math.abs(delta - Math.PI) < 0.001) delta = Math.PI;
    stateRef.current.targetAngle = current + delta;
    stateRef.current.activeIndex = activeIndex;
  }, [activeIndex, items.length]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || items.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    camera.position.set(0, 0.35, 9.6);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'h-full w-full block cursor-grab active:cursor-grabbing touch-pan-y';
    host.appendChild(renderer.domElement);

    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const radius = 3.9;
    const cardGeo = new THREE.PlaneGeometry(2.75, 3.44);
    const borderGeo = new THREE.EdgesGeometry(cardGeo);
    const borderMat = new THREE.LineBasicMaterial({ color: 0xc6a15b, transparent: true, opacity: 0.7 });

    const cardEntries: {
      group: THREE.Group;
      mesh: THREE.Mesh;
      material: THREE.MeshBasicMaterial;
      texture?: THREE.CanvasTexture;
      index: number;
      baseAngle: number;
    }[] = [];

    let disposed = false;
    const step = (Math.PI * 2) / items.length;

    items.forEach((item, index) => {
      const baseAngle = index * step;
      const group = new THREE.Group();
      group.position.set(Math.sin(baseAngle) * radius, 0, Math.cos(baseAngle) * radius);
      group.rotation.y = baseAngle;

      const material = new THREE.MeshBasicMaterial({ color: 0x1c1712, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(cardGeo, material);
      mesh.userData = { index };
      group.add(mesh);

      const border = new THREE.LineSegments(borderGeo, borderMat);
      border.position.z = 0.01;
      group.add(border);

      carouselGroup.add(group);
      const entry: (typeof cardEntries)[number] = {
        group,
        mesh,
        material,
        index,
        baseAngle,
      };
      cardEntries.push(entry);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const tex = createFramedCardTexture(img, index, item.label);
        entry.texture = tex;
        material.color.setHex(0xffffff);
        material.map = tex;
        material.needsUpdate = true;
      };
      img.src = item.image;
    });

    // Subtle floating gold motes in background
    const dustCount = 48;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 14;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = createDustTexture();
    const dustMat = new THREE.PointsMaterial({
      size: 0.14,
      map: dustTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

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
      camera.position.z = w < 640 ? 11.4 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    const dom = renderer.domElement;

    const onPointerDown = (event: PointerEvent) => {
      const s = stateRef.current;
      s.dragging = true;
      s.dragMoved = false;
      s.startX = event.clientX;
      s.startAngle = s.targetAngle;
      dom.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      stateRef.current.pointerX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      stateRef.current.pointerY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;

      const s = stateRef.current;
      if (!s.dragging) return;
      const dx = event.clientX - s.startX;
      if (Math.abs(dx) > 6) s.dragMoved = true;
      s.targetAngle = s.startAngle + dx * 0.0065;
    };

    const onPointerUp = (event: PointerEvent) => {
      const s = stateRef.current;
      const wasClick = s.dragging && !s.dragMoved;
      s.dragging = false;
      if (dom.hasPointerCapture(event.pointerId)) {
        dom.releasePointerCapture(event.pointerId);
      }

      if (wasClick) {
        const rect = dom.getBoundingClientRect();
        ndc.x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        ndc.y = -((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(cardEntries.map((c) => c.mesh));
        if (hits[0]?.object?.userData?.index !== undefined) {
          onSelect(Number(hits[0].object.userData.index));
          return;
        }
      }

      // Snap to nearest card after drag
      const snappedIndex =
        ((Math.round(-s.targetAngle / step) % items.length) + items.length) % items.length;
      if (snappedIndex !== s.activeIndex) {
        onSelect(snappedIndex);
      } else {
        s.targetAngle = Math.round(s.targetAngle / step) * step;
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
      const s = stateRef.current;
      s.currentAngle += (s.targetAngle - s.currentAngle) * (reduced ? 0.3 : 0.085);
      carouselGroup.rotation.y = s.currentAngle;

      // Subtle floating + depth dimming on back cards
      for (const entry of cardEntries) {
        const worldAngle = entry.baseAngle + s.currentAngle;
        const depth = Math.cos(worldAngle); // 1 = front, -1 = back
        const scale = 0.88 + Math.max(0, depth) * 0.14;
        entry.group.scale.setScalar(scale);
        entry.group.position.y = reduced ? 0 : Math.sin(t * 0.9 + entry.index * 1.4) * 0.07;
        entry.material.opacity = 0.42 + Math.max(0, (depth + 1) / 2) * 0.58;
      }

      if (!reduced) {
        camera.position.x += (s.pointerX * 0.45 - camera.position.x) * 0.04;
        camera.position.y += (0.35 - s.pointerY * 0.25 - camera.position.y) * 0.04;
        dustPoints.rotation.y = t * 0.02;
      }
      camera.lookAt(0, 0, 0);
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
      cardGeo.dispose();
      borderGeo.dispose();
      borderMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dustTex.dispose();
      cardEntries.forEach((c) => {
        c.texture?.dispose();
        c.material.dispose();
      });
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [items, onSelect]);

  if (failed) {
    return (
      <div className="grid gap-4 px-[6vw] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect(index)}
            className="group overflow-hidden border border-primary/35 bg-[#120e0b] text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt={item.label} className="aspect-[4/5] w-full object-cover" />
            <p className="p-4 font-heading text-xl text-[#FFFDF8]">{item.label}</p>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative h-[430px] w-full sm:h-[520px]">
      <div ref={hostRef} className="h-full w-full" />
      <p className="pointer-events-none absolute top-2 right-[6vw] text-[10px] uppercase tracking-[0.22em] text-[#E4CC96]/75">
        Drag or click any frame · 3D View
      </p>
    </div>
  );
}
