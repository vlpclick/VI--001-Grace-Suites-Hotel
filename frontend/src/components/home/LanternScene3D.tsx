'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface LanternCameraState {
  x: number;
  z: number;
  a: number;
  b: number;
  c: number;
}

interface LanternScene3DProps {
  stateRef: MutableRefObject<LanternCameraState>;
  active: boolean;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(194, 157, 85, 0.8)');
    grad.addColorStop(1, 'rgba(194, 157, 85, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Scroll-driven Three.js paper lanterns & drifting fireflies scene.
 * Reads target camera & glow state from `stateRef` with zero React re-renders.
 */
export function LanternScene3D({ stateRef, active }: LanternScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.className = 'pointer-events-none absolute inset-0 h-full w-full';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    const glowTex = createGlowTexture();

    const profile = Array.from({ length: 17 }, (_, i) => {
      const radius = 0.9 + Math.sin((i / 16) * Math.PI) * 0.9;
      const y = (i / 16) * 4 - 2;
      return new THREE.Vector2(radius, y);
    });

    const latheGeo = new THREE.LatheGeometry(profile, 24);
    const wireframeGeo = new THREE.WireframeGeometry(latheGeo);
    const ringGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.25, 24);
    const cordGeo = new THREE.CylinderGeometry(0.02, 0.02, 20);
    const brassMat = new THREE.MeshBasicMaterial({ color: 0x93743c });
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x93743c,
      transparent: true,
      opacity: 0.55,
    });

    const disposables: Array<{ dispose: () => void }> = [
      glowTex,
      latheGeo,
      wireframeGeo,
      ringGeo,
      cordGeo,
      brassMat,
      wireMat,
    ];

    const lanterns = [0, 14, 28].map((xPos) => {
      const group = new THREE.Group();
      const paperMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      group.add(new THREE.Mesh(latheGeo, paperMat));
      group.add(new THREE.LineSegments(wireframeGeo, wireMat));

      for (const yOffset of [2.1, -2.1]) {
        const collar = new THREE.Mesh(ringGeo, brassMat);
        collar.position.y = yOffset;
        group.add(collar);
      }

      const cord = new THREE.Mesh(cordGeo, brassMat);
      cord.position.y = 12;
      group.add(cord);

      const haloMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(10, 10, 1);
      group.add(halo);

      group.position.x = xPos;
      scene.add(group);
      disposables.push(paperMat, haloMat);

      return { group, paperMat, haloMat };
    });

    // Floating warm fireflies
    const fireflyCount = 260;
    const positions = new Float32Array(fireflyCount * 3);
    const seeds = Array.from({ length: fireflyCount }, () => [
      Math.random() * 60 - 16,
      Math.random() * 18 - 9,
      Math.random() * 14 - 8,
      Math.random() * Math.PI * 2,
    ]);
    const fireflyGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    fireflyGeo.setAttribute('position', posAttr);
    const fireflyMat = new THREE.PointsMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      size: 0.28,
    });
    scene.add(new THREE.Points(fireflyGeo, fireflyMat));
    disposables.push(fireflyGeo, fireflyMat);

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      camera.setViewOffset(
        width,
        height,
        width > 800 ? -width * 0.23 : 0,
        width > 800 ? 0 : height * 0.22,
        width,
        height,
      );
      camera.updateProjectionMatrix();
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    let mouseX = 0;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const unlitColor = new THREE.Color(0xe6dfd2);
    const litColor = new THREE.Color(0xd9b46c);
    const startTime = performance.now();
    let rafId = 0;

    // Snap camera immediately to initial scroll state so lanterns don't fly in on mount
    const initState = stateRef.current;
    const initFarScale = initState.z > 12 ? Math.max(1, 1.1 / camera.aspect) : 1;
    camera.position.x = initState.x;
    camera.position.z = initState.z * (1 + (initFarScale - 1) * ((initState.z - 12) / 22));

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!activeRef.current) return;

      const t = (now - startTime) * 0.001;
      const state = stateRef.current;
      const glows = [state.a, state.b, state.c];

      lanterns.forEach((lantern, index) => {
        const glow = glows[index] ?? 0.08;
        lantern.paperMat.color.copy(unlitColor).lerp(litColor, glow);
        lantern.haloMat.opacity = glow * (0.55 + Math.sin(t * 7 + index) * 0.04);
        lantern.group.rotation.set(
          0,
          t * 0.2 + index,
          Math.sin(t * 0.9 + index * 2) * 0.045 + mouseX * 0.08,
        );
      });

      for (let i = 0; i < fireflyCount; i++) {
        const [bx, by, bz, phase] = seeds[i];
        positions[i * 3] = bx + Math.sin(t * 0.4 + phase);
        positions[i * 3 + 1] = by + Math.cos(t * 0.6 + phase) * 0.6;
        positions[i * 3 + 2] = bz;
      }
      posAttr.needsUpdate = true;

      const farScale = state.z > 12 ? Math.max(1, 1.1 / camera.aspect) : 1;
      const targetX = state.x + mouseX * 1.5;
      const targetZ = state.z * (1 + (farScale - 1) * ((state.z - 12) / 22));
      camera.position.x += (targetX - camera.position.x) * 0.24;
      camera.position.z += (targetZ - camera.position.z) * 0.24;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', handlePointerMove);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [stateRef]);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
