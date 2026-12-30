'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface PhilosophyKeyState {
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  camZ: number;
  glow: number;
}

interface PhilosophyKeyScene3DProps {
  stateRef: MutableRefObject<PhilosophyKeyState>;
  active: boolean;
  onUnsupported?: () => void;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(228, 204, 150, 0.85)');
    grad.addColorStop(0.45, 'rgba(198, 161, 91, 0.25)');
    grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Procedural 3D brushed-brass hotel key rotating in depth on scroll.
 * Reads animation state from `stateRef` with zero per-frame React re-renders.
 */
export function PhilosophyKeyScene3D({
  stateRef,
  active,
  onUnsupported,
}: PhilosophyKeyScene3DProps) {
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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    const disposables: Array<{ dispose: () => void }> = [];

    const brassMaterial = new THREE.MeshStandardMaterial({
      color: 0xd6b470,
      metalness: 0.86,
      roughness: 0.22,
    });
    const warmBrassDark = new THREE.MeshStandardMaterial({
      color: 0x9b7a40,
      metalness: 0.8,
      roughness: 0.32,
    });
    disposables.push(brassMaterial, warmBrassDark);

    const keyGroup = new THREE.Group();

    // Ornate double-ring bow
    const outerBowGeo = new THREE.TorusGeometry(0.95, 0.11, 20, 48);
    const outerBow = new THREE.Mesh(outerBowGeo, brassMaterial);
    outerBow.position.y = 1.65;
    keyGroup.add(outerBow);

    const innerBowGeo = new THREE.TorusGeometry(0.62, 0.055, 16, 36);
    const innerBow = new THREE.Mesh(innerBowGeo, warmBrassDark);
    innerBow.position.y = 1.65;
    keyGroup.add(innerBow);

    // Centerpiece Grace diamond emblem inside bow
    const jewelGeo = new THREE.OctahedronGeometry(0.28, 0);
    jewelGeo.scale(0.8, 1.15, 0.45);
    const jewel = new THREE.Mesh(jewelGeo, brassMaterial);
    jewel.position.y = 1.65;
    keyGroup.add(jewel);

    // Fluted cylindrical shaft
    const shaftGeo = new THREE.CylinderGeometry(0.11, 0.11, 3.25, 24);
    const shaft = new THREE.Mesh(shaftGeo, brassMaterial);
    shaft.position.y = -0.75;
    keyGroup.add(shaft);

    // Turned collar rings along shaft
    const collarGeo = new THREE.TorusGeometry(0.18, 0.045, 14, 28);
    for (const yPos of [0.58, 0.42, -2.25]) {
      const collar = new THREE.Mesh(collarGeo, warmBrassDark);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = yPos;
      keyGroup.add(collar);
    }

    // Architectural ward teeth / key bit
    const bitStemGeo = new THREE.BoxGeometry(0.74, 0.56, 0.12);
    const bitStem = new THREE.Mesh(bitStemGeo, brassMaterial);
    bitStem.position.set(0.38, -1.9, 0);
    keyGroup.add(bitStem);

    const bitNotchGeo = new THREE.BoxGeometry(0.45, 0.22, 0.14);
    const bitNotch = new THREE.Mesh(bitNotchGeo, warmBrassDark);
    bitNotch.position.set(0.3, -1.48, 0);
    keyGroup.add(bitNotch);

    // Slight hero poise angle
    keyGroup.rotation.z = -0.18;
    scene.add(keyGroup);

    // Subtle glowing radial halo & ambient gold dust around key
    const glowTex = createGlowTexture();
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(6.4, 6.4, 1);
    halo.position.set(0, 0.3, -1.2);
    scene.add(halo);

    const particleCount = 54;
    const dustPositions = new Float32Array(particleCount * 3);
    const dustSeeds = Array.from({ length: particleCount }, () => [
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 4 - 0.5,
      Math.random() * Math.PI * 2,
    ]);
    const dustGeo = new THREE.BufferGeometry();
    const dustAttr = new THREE.BufferAttribute(dustPositions, 3);
    dustGeo.setAttribute('position', dustAttr);
    const dustMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    disposables.push(
      outerBowGeo,
      innerBowGeo,
      jewelGeo,
      shaftGeo,
      collarGeo,
      bitStemGeo,
      bitNotchGeo,
      glowTex,
      haloMat,
      dustGeo,
      dustMat,
    );

    // Studio warm gold three-point lighting
    scene.add(new THREE.AmbientLight(0xfff1d6, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfff4de, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc6a15b, 4.5, 18);
    rimLight.position.set(-4, -2, 4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe4cc96, 0.9);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      // Offset key into the left column on desktop, upper canvas on mobile
      camera.setViewOffset(
        width,
        height,
        width >= 1024 ? width * 0.22 : 0,
        width >= 1024 ? 0 : height * 0.24,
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

      keyGroup.rotation.x = state.rotX - mouseY * 0.14;
      keyGroup.rotation.y = state.rotY + mouseX * 0.24 + Math.sin(t * 0.7) * 0.05;
      keyGroup.rotation.z = state.rotZ;
      keyGroup.position.y = Math.sin(t * 0.95) * 0.12;
      keyGroup.scale.setScalar(state.scale);

      camera.position.z = state.camZ;
      haloMat.opacity = state.glow * (0.45 + Math.sin(t * 2.2) * 0.06);

      for (let i = 0; i < particleCount; i++) {
        const [bx, by, bz, phase] = dustSeeds[i];
        dustPositions[i * 3] = bx + Math.sin(t * 0.35 + phase) * 0.25;
        dustPositions[i * 3 + 1] = by + Math.cos(t * 0.45 + phase) * 0.3;
        dustPositions[i * 3 + 2] = bz;
      }
      dustAttr.needsUpdate = true;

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
