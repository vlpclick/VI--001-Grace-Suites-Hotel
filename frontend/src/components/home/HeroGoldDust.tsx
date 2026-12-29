'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/motion';

function createGoldParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 243, 212, 1)');
    gradient.addColorStop(0.35, 'rgba(228, 204, 150, 0.72)');
    gradient.addColorStop(0.7, 'rgba(198, 161, 91, 0.22)');
    gradient.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function HeroGoldDust() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion() || window.innerWidth < 768) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.z = 12;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.domElement.className = 'h-full w-full block';
    host.appendChild(renderer.domElement);

    const count = 80;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 2);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      velocities[i * 2] = (Math.random() - 0.5) * 0.0028;
      velocities[i * 2 + 1] = 0.0025 + Math.random() * 0.004;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const texture = createGoldParticleTexture();
    const material = new THREE.PointsMaterial({
      size: 0.24,
      map: texture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let targetX = 0;
    let targetY = 0;
    let isVisible = true;
    let rafId = 0;

    function handleMouseMove(event: MouseEvent) {
      targetX = (event.clientX / window.innerWidth - 0.5) * 0.9;
      targetY = -(event.clientY / window.innerHeight - 0.5) * 0.55;
    }

    function handleResize() {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < count; i += 1) {
        const ix = i * 3;
        arr[ix] += velocities[i * 2];
        arr[ix + 1] += velocities[i * 2 + 1];

        if (arr[ix + 1] > 5.8) arr[ix + 1] = -5.8;
        if (arr[ix] > 9.5) arr[ix] = -9.5;
        if (arr[ix] < -9.5) arr[ix] = 9.5;
      }
      attr.needsUpdate = true;

      camera.position.x += (targetX - camera.position.x) * 0.03;
      camera.position.y += (targetY - camera.position.y) * 0.03;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" />;
}
