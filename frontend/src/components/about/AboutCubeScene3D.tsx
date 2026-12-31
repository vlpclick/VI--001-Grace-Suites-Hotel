'use client';

import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CUBE_FACES, CUBE_MODEL_PATH } from './about-cube-data';

export interface AboutCubeScrollState {
  scrollProgress: number;
}

interface AboutCubeScene3DProps {
  activeFace: number;
  isManuallySelected: boolean;
  active: boolean;
  scrollStateRef: MutableRefObject<AboutCubeScrollState>;
  onFaceSelect?: (faceIndex: number) => void;
  onUnsupported?: () => void;
}

function createGlowTexture(colorRgbaInner: string, colorRgbaMid: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, colorRgbaInner);
    grad.addColorStop(0.45, colorRgbaMid);
    grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  const tau = Math.PI * 2;
  let diff = ((target - current) % tau + tau + Math.PI) % tau - Math.PI;
  if (diff < -Math.PI) diff += tau;
  return current + diff * alpha;
}

/**
 * Interactive Three.js GLB viewer for `/models/grace-suites-cube.glb`.
 * Supports GSAP scroll-scrubbed rotation, face selection, and direct pointer drag.
 */
export function AboutCubeScene3D({
  activeFace,
  isManuallySelected,
  active,
  scrollStateRef,
  onFaceSelect,
  onUnsupported,
}: AboutCubeScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const activeFaceRef = useRef(activeFace);
  const manualModeRef = useRef(isManuallySelected);
  const onFaceSelectRef = useRef(onFaceSelect);
  const onUnsupportedRef = useRef(onUnsupported);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    activeFaceRef.current = activeFace;
  }, [activeFace]);

  useEffect(() => {
    manualModeRef.current = isManuallySelected;
  }, [isManuallySelected]);

  useEffect(() => {
    onFaceSelectRef.current = onFaceSelect;
  }, [onFaceSelect]);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.className =
      'block h-full w-full cursor-grab active:cursor-grabbing touch-pan-y select-none';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      50,
    );
    camera.position.set(0, 0.12, 6.2);

    const cubePivot = new THREE.Group();
    scene.add(cubePivot);

    // Subtle antique-gold wireframe frame & corner pins around the 2x2x2 cube
    const cageGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.04, 2.04, 2.04));
    const cageMat = new THREE.LineBasicMaterial({
      color: 0xc6a15b,
      transparent: true,
      opacity: 0.72,
    });
    const cage = new THREE.LineSegments(cageGeo, cageMat);
    cubePivot.add(cage);

    const outerHaloGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.22, 2.22, 2.22));
    const outerHaloMat = new THREE.LineBasicMaterial({
      color: 0x9d7b3b,
      transparent: true,
      opacity: 0.24,
    });
    const outerHalo = new THREE.LineSegments(outerHaloGeo, outerHaloMat);
    cubePivot.add(outerHalo);

    // Grounded soft shadow disc beneath the floating cube
    const shadowTex = createGlowTexture('rgba(8, 8, 8, 0.22)', 'rgba(8, 8, 8, 0.08)');
    const shadowMat = new THREE.SpriteMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowSprite = new THREE.Sprite(shadowMat);
    shadowSprite.position.set(0, -1.85, 0);
    shadowSprite.scale.set(4.2, 1.15, 1);
    scene.add(shadowSprite);

    // Ambient floating brass dust particles
    const particleCount = 36;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 2.0 + ((i * 7) % 13) * 0.12;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (((i * 11) % 19) / 19 - 0.5) * 3.2;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustTex = createGlowTexture('rgba(198, 161, 91, 0.9)', 'rgba(157, 123, 59, 0.3)');
    const dustMat = new THREE.PointsMaterial({
      size: 0.11,
      map: dustTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Soft studio fill in case GLB materials use any roughness response
    const ambientLight = new THREE.AmbientLight(0xfffdf8, 1.15);
    const keyLight = new THREE.DirectionalLight(0xe4cc96, 1.2);
    keyLight.position.set(3, 4, 5);
    scene.add(ambientLight, keyLight);

    let disposed = false;
    let loadedModel: THREE.Object3D | null = null;
    const loader = new GLTFLoader();

    loader.load(
      CUBE_MODEL_PATH,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        // Normalize center & scale cleanly to 2 units regardless of upstream transforms
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 2.0 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));

        loadedModel = root;
        cubePivot.add(root);
        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) {
          setLoading(false);
          onUnsupportedRef.current?.();
        }
      },
    );

    const resize = () => {
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w < 460 ? 7.0 : 6.1;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Drag & hover state
    let isDragging = false;
    let dragVelocityX = 0;
    let dragVelocityY = 0;
    let lastX = 0;
    let lastY = 0;
    let userOverrideUntil = 0;
    let currentRotX = 0.24;
    let currentRotY = -0.45;
    let hoverOffsetX = 0;
    let hoverOffsetY = 0;
    let lastAutoReportedFace = -1;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dragVelocityX = 0;
      dragVelocityY = 0;
      userOverrideUntil = performance.now() + 4500;
      canvasEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      hoverOffsetY = nx * 0.14;
      hoverOffsetX = ny * 0.1;

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      currentRotY += dx * 0.0085;
      currentRotX = Math.max(-Math.PI * 0.52, Math.min(Math.PI * 0.52, currentRotX + dy * 0.0085));
      dragVelocityY = dx * 0.003;
      dragVelocityX = dy * 0.003;
      userOverrideUntil = performance.now() + 4500;
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      userOverrideUntil = performance.now() + 3600;
      if (canvasEl.hasPointerCapture(e.pointerId)) {
        canvasEl.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      hoverOffsetX = 0;
      hoverOffsetY = 0;
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', endDrag);
    canvasEl.addEventListener('pointercancel', endDrag);
    canvasEl.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!activeRef.current) return;

      const elapsed = clock.getElapsedTime();
      const now = performance.now();

      if (isDragging) {
        cubePivot.rotation.set(currentRotX, currentRotY, 0);
      } else if (now < userOverrideUntil) {
        currentRotY += dragVelocityY;
        currentRotX = Math.max(
          -Math.PI * 0.52,
          Math.min(Math.PI * 0.52, currentRotX + dragVelocityX),
        );
        dragVelocityX *= 0.92;
        dragVelocityY *= 0.92;
        cubePivot.rotation.set(
          currentRotX + hoverOffsetX * 0.35,
          currentRotY + hoverOffsetY * 0.35,
          0,
        );
      } else if (manualModeRef.current) {
        const spec = CUBE_FACES[activeFaceRef.current] ?? CUBE_FACES[0];
        const targetX = spec.rotX + Math.sin(elapsed * 0.7) * 0.04 + hoverOffsetX;
        const targetY = spec.rotY + Math.cos(elapsed * 0.5) * 0.05 + hoverOffsetY;
        currentRotX = shortestAngleLerp(currentRotX, targetX, 0.085);
        currentRotY = shortestAngleLerp(currentRotY, targetY, 0.085);
        cubePivot.rotation.set(currentRotX, currentRotY, 0);
      } else {
        // Scroll-driven showcase: smoothly rotate across all 6 faces as user scrolls
        const p = Math.max(0, Math.min(1, scrollStateRef.current.scrollProgress));
        const faceFloat = p * (CUBE_FACES.length - 1);
        const lowIdx = Math.floor(faceFloat);
        const highIdx = Math.min(CUBE_FACES.length - 1, lowIdx + 1);
        const frac = faceFloat - lowIdx;

        const a = CUBE_FACES[lowIdx];
        const b = CUBE_FACES[highIdx];
        const targetX = a.rotX + (b.rotX - a.rotX) * frac + 0.14 + hoverOffsetX;
        const targetY = a.rotY + (b.rotY - a.rotY) * frac - 0.18 + Math.sin(elapsed * 0.45) * 0.04 + hoverOffsetY;

        currentRotX += (targetX - currentRotX) * 0.1;
        currentRotY += (targetY - currentRotY) * 0.1;
        cubePivot.rotation.set(currentRotX, currentRotY, 0);

        const nearestIdx = Math.round(faceFloat);
        if (nearestIdx !== lastAutoReportedFace) {
          lastAutoReportedFace = nearestIdx;
          onFaceSelectRef.current?.(nearestIdx);
        }
      }

      // Gentle levitation & subtle brass outer-cage breath
      cubePivot.position.y = Math.sin(elapsed * 1.15) * 0.07;
      outerHalo.rotation.y = elapsed * 0.08;
      dustPoints.rotation.y = elapsed * 0.05;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', endDrag);
      canvasEl.removeEventListener('pointercancel', endDrag);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);

      cageGeo.dispose();
      cageMat.dispose();
      outerHaloGeo.dispose();
      outerHaloMat.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dustTex.dispose();

      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const mat of mats) {
              if (!mat) continue;
              if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
              if ('emissiveMap' in mat && mat.emissiveMap) (mat.emissiveMap as THREE.Texture).dispose();
              mat.dispose();
            }
          }
        });
      }

      renderer.dispose();
      canvasEl.remove();
    };
  }, [scrollStateRef]);

  return (
    <div className="relative h-full w-full">
      {loading ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-[10px] uppercase tracking-[0.26em] text-[#8B6B2E]">
          Loading 3D suite cube…
        </div>
      ) : null}
      <div ref={hostRef} className="h-full w-full" aria-label="Interactive 3D Grace Suites photo cube" />
    </div>
  );
}
