'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { prefersReducedMotion } from '@/lib/motion';

interface PanoramaViewerProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
}

export function PanoramaViewer({ src, alt, fallbackSrc }: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(() => !prefersReducedMotion());
  const [gyroActive, setGyroActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stateRef = useRef({
    lon: 180,
    lat: 0,
    targetLon: 180,
    targetLat: 0,
    fov: 75,
    targetFov: 75,
    autoOrbit: !prefersReducedMotion(),
    gyroActive: false,
    dragging: false,
    startX: 0,
    startY: 0,
    startLon: 180,
    startLat: 0,
  });

  useEffect(() => {
    stateRef.current.autoOrbit = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    stateRef.current.gyroActive = gyroActive;
  }, [gyroActive]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      stateRef.current.fov,
      host.clientWidth / Math.max(1, host.clientHeight),
      1,
      1100,
    );

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'h-full w-full block cursor-grab active:cursor-grabbing touch-none';
    host.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    const loader = new THREE.TextureLoader();
    const texture = loader.load(
      src,
      (tex) => {
        if (disposed) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        material.map = tex;
        material.needsUpdate = true;
        setLoaded(true);
      },
      undefined,
      () => {
        if (!disposed) setFailed(true);
      },
    );

    let isVisible = true;
    let rafId = 0;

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

    const onPointerDown = (event: PointerEvent) => {
      const s = stateRef.current;
      s.dragging = true;
      s.startX = event.clientX;
      s.startY = event.clientY;
      s.startLon = s.targetLon;
      s.startLat = s.targetLat;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.dragging) return;
      s.targetLon = (s.startX - event.clientX) * 0.16 + s.startLon;
      s.targetLat = Math.max(-75, Math.min(75, (event.clientY - s.startY) * 0.16 + s.startLat));
    };

    const onPointerUp = (event: PointerEvent) => {
      stateRef.current.dragging = false;
      if ((event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) {
        (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
      }
    };

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      const s = stateRef.current;
      if (!s.gyroActive || s.dragging) return;
      if (typeof event.alpha === 'number' && typeof event.beta === 'number') {
        s.targetLon = 360 - event.alpha;
        s.targetLat = Math.max(-60, Math.min(60, event.beta - 45));
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('deviceorientation', onDeviceOrientation);

    const target = new THREE.Vector3();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const s = stateRef.current;
      if (s.autoOrbit && !s.dragging && !s.gyroActive) {
        s.targetLon += 0.045;
      }

      s.lon += (s.targetLon - s.lon) * 0.12;
      s.lat += (s.targetLat - s.lat) * 0.12;
      s.fov += (s.targetFov - s.fov) * 0.12;

      if (Math.abs(camera.fov - s.fov) > 0.01) {
        camera.fov = s.fov;
        camera.updateProjectionMatrix();
      }

      const phi = THREE.MathUtils.degToRad(90 - s.lat);
      const theta = THREE.MathUtils.degToRad(s.lon);
      target.set(
        500 * Math.sin(phi) * Math.cos(theta),
        500 * Math.cos(phi),
        500 * Math.sin(phi) * Math.sin(theta),
      );
      camera.lookAt(target);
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
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [src]);

  async function toggleGyro() {
    if (gyroActive) {
      setGyroActive(false);
      return;
    }
    const DeviceOrientation = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DeviceOrientation?.requestPermission === 'function') {
      try {
        const result = await DeviceOrientation.requestPermission();
        if (result !== 'granted') return;
      } catch {
        return;
      }
    }
    setAutoOrbit(false);
    setGyroActive(true);
  }

  async function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await el.requestFullscreen?.().catch(() => {});
    }
  }

  function zoomBy(delta: number) {
    const s = stateRef.current;
    s.targetFov = Math.max(45, Math.min(92, s.targetFov + delta));
  }

  function resetView() {
    const s = stateRef.current;
    s.targetLon = 180;
    s.targetLat = 0;
    s.targetFov = 75;
  }

  if (failed) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden border border-primary/40 bg-[#120e0b]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fallbackSrc || src} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  const controlCls =
    'inline-flex h-9 items-center gap-1.5 border border-primary/40 bg-[#080808]/80 px-3 text-[11px] uppercase tracking-[0.14em] text-[#F4F0E8] backdrop-blur-md transition hover:border-primary hover:text-[#E4CC96] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E4CC96]';

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/10] w-full overflow-hidden border border-primary/45 bg-[#0d0a08] sm:aspect-[16/9]"
      aria-label={alt}
    >
      <div ref={hostRef} className="h-full w-full" />

      {!loaded && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-[#0d0a08]/90 text-xs uppercase tracking-[0.2em] text-[#E4CC96]">
          Loading 360° view…
        </div>
      )}

      <div className="pointer-events-none absolute top-4 left-4 border border-primary/35 bg-[#080808]/75 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#E4CC96] backdrop-blur-md">
        Drag to look around · 360°
      </div>

      <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setAutoOrbit((v) => !v)} className={controlCls}>
            {autoOrbit ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
            <span>{autoOrbit ? 'Pause' : 'Auto-orbit'}</span>
          </button>
          <button type="button" onClick={toggleGyro} className={controlCls} aria-pressed={gyroActive}>
            <Compass className="size-3.5" aria-hidden />
            <span>{gyroActive ? 'Tilt on' : 'Phone tilt'}</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => zoomBy(-10)} aria-label="Zoom in" className={controlCls}>
            <ZoomIn className="size-3.5" aria-hidden />
          </button>
          <button type="button" onClick={() => zoomBy(10)} aria-label="Zoom out" className={controlCls}>
            <ZoomOut className="size-3.5" aria-hidden />
          </button>
          <button type="button" onClick={resetView} aria-label="Reset camera view" className={controlCls}>
            <RotateCcw className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className={controlCls}
          >
            {isFullscreen ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}
