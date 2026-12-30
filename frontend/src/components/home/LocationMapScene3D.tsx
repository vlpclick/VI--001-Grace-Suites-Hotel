'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface LocationMapState {
  route0: number; // 0..1 Kanpur Central
  route1: number; // 0..1 Kanpur Airport
  route2: number; // 0..1 Civil Lines
  activeIndex: number;
}

interface LocationMapScene3DProps {
  stateRef: MutableRefObject<LocationMapState>;
  active: boolean;
  onUnsupported?: () => void;
}

const HUB_NODES = [
  { start: new THREE.Vector3(-3.3, 0.05, -1.7), mid: new THREE.Vector3(-1.5, 0.55, -0.6), color: 0xe4cc96 },
  { start: new THREE.Vector3(3.4, 0.05, 1.85), mid: new THREE.Vector3(1.65, 0.65, 0.7), color: 0xc6a15b },
  { start: new THREE.Vector3(-2.35, 0.05, 2.15), mid: new THREE.Vector3(-1.1, 0.5, 1.0), color: 0xf4e3b8 },
] as const;

function createBeaconTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, 'rgba(255, 243, 212, 0.95)');
    grad.addColorStop(0.4, 'rgba(198, 161, 91, 0.35)');
    grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * 3D Kanpur architectural relief map with animated gold spline routes converging
 * from Kanpur Central, Kanpur Airport, and Civil Lines to Grace Suites.
 */
export function LocationMapScene3D({
  stateRef,
  active,
  onUnsupported,
}: LocationMapScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const onUnsupportedRef = useRef(onUnsupported);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    onUnsupportedRef.current = onUnsupported;
  }, [onUnsupported]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnsupportedRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'pointer-events-none block h-full w-full';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 4.2, 8.2);
    camera.lookAt(0, 0, 0);

    const disposables: Array<{ dispose: () => void }> = [];
    const mapGroup = new THREE.Group();
    mapGroup.rotation.x = 0.08;
    scene.add(mapGroup);

    // Subtle brass architectural coordinate grid & concentric rings
    const grid = new THREE.GridHelper(11, 22, 0xc6a15b, 0x2b2418);
    grid.position.y = -0.02;
    mapGroup.add(grid);
    disposables.push(grid.geometry);
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => disposables.push(m));
    } else {
      disposables.push(grid.material);
    }

    const ringMat = new THREE.LineBasicMaterial({
      color: 0xc6a15b,
      transparent: true,
      opacity: 0.35,
    });
    disposables.push(ringMat);

    for (const radius of [1.2, 2.5, 3.9]) {
      const ringGeo = new THREE.RingGeometry(radius - 0.012, radius + 0.012, 64);
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      mapGroup.add(ring);
      disposables.push(ringGeo);
    }

    // Destination spire at Grace Suites center (0,0,0)
    const beaconTex = createBeaconTexture();
    const spireGeo = new THREE.CylinderGeometry(0.05, 0.18, 0.85, 16);
    const spireMat = new THREE.MeshBasicMaterial({ color: 0xe4cc96 });
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = 0.42;
    mapGroup.add(spire);

    const centerGlowMat = new THREE.SpriteMaterial({
      map: beaconTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const centerGlow = new THREE.Sprite(centerGlowMat);
    centerGlow.scale.set(2.2, 2.2, 1);
    centerGlow.position.y = 0.45;
    mapGroup.add(centerGlow);

    const hubPinGeo = new THREE.OctahedronGeometry(0.14, 0);
    const travelerGeo = new THREE.SphereGeometry(0.075, 12, 12);
    disposables.push(beaconTex, spireGeo, spireMat, centerGlowMat, hubPinGeo, travelerGeo);

    const destination = new THREE.Vector3(0, 0.14, 0);

    const routes = HUB_NODES.map((hub) => {
      const curve = new THREE.CatmullRomCurve3([hub.start, hub.mid, destination]);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.032, 8, false);
      const indexCount = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
      tubeGeo.setDrawRange(0, 0);

      const tubeMat = new THREE.MeshBasicMaterial({
        color: hub.color,
        transparent: true,
        opacity: 0.9,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      mapGroup.add(tubeMesh);

      const pinMat = new THREE.MeshBasicMaterial({
        color: hub.color,
        transparent: true,
        opacity: 0.5,
      });
      const pin = new THREE.Mesh(hubPinGeo, pinMat);
      pin.position.copy(hub.start).setY(0.18);
      mapGroup.add(pin);

      const travelerMat = new THREE.MeshBasicMaterial({
        color: 0xfff3d4,
        transparent: true,
        opacity: 0,
      });
      const traveler = new THREE.Mesh(travelerGeo, travelerMat);
      mapGroup.add(traveler);

      disposables.push(tubeGeo, tubeMat, pinMat, travelerMat);

      return { curve, tubeGeo, indexCount, tubeMat, pin, pinMat, traveler, travelerMat };
    });

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      camera.setViewOffset(
        width,
        height,
        width >= 1024 ? width * 0.2 : 0,
        width >= 1024 ? 0 : height * 0.22,
        width,
        height,
      );
      camera.updateProjectionMatrix();
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(host);

    let mouseX = 0;
    let mouseY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      mouseY = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!activeRef.current || document.hidden) return;

      const t = (now - startTime) * 0.001;
      const state = stateRef.current;
      const progresses = [state.route0, state.route1, state.route2];

      mapGroup.rotation.y = Math.sin(t * 0.22) * 0.14 + mouseX * 0.22;
      mapGroup.rotation.x = 0.08 - mouseY * 0.1;
      centerGlow.scale.setScalar(2.1 + Math.sin(t * 2.4) * 0.2);

      routes.forEach((r, idx) => {
        const p = THREE.MathUtils.clamp(progresses[idx] ?? 0, 0, 1);
        const drawCount = Math.floor(p * r.indexCount);
        r.tubeGeo.setDrawRange(0, drawCount);
        r.tubeMat.opacity = idx === state.activeIndex ? 0.98 : 0.48;
        r.pinMat.opacity = 0.35 + p * 0.65;
        r.pin.rotation.y = t * 1.1 + idx;

        if (p > 0.02 && p < 0.99) {
          r.traveler.position.copy(r.curve.getPointAt(p));
          r.travelerMat.opacity = 0.95;
        } else {
          r.travelerMat.opacity = 0;
        }
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [stateRef]);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
