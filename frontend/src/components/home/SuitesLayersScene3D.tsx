'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface SuitesCameraState {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  activeProgress: number;
}

interface SuitesLayersScene3DProps {
  stateRef: MutableRefObject<SuitesCameraState>;
  active: boolean;
  images: readonly string[];
  onUnsupported?: () => void;
}

const PANEL_LAYOUTS = [
  { x: -3.2, y: 0.15, z: 6.0, rotY: 0.12 },
  { x: 0.2, y: -0.05, z: 0.0, rotY: -0.08 },
  { x: 3.4, y: 0.1, z: -6.0, rotY: 0.1 },
] as const;

/**
 * Renders three depth-layered architectural room panels in Three.js so the camera
 * can glide through each suite tier on scroll without React re-renders.
 */
export function SuitesLayersScene3D({
  stateRef,
  active,
  images,
  onUnsupported,
}: SuitesLayersScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const imagesRef = useRef(images);
  const onUnsupportedRef = useRef(onUnsupported);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    onUnsupportedRef.current = onUnsupported;
  }, [onUnsupported]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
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
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'pointer-events-none block h-full w-full';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080808, 0.042);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(-3.2, 0.15, 11.4);

    const disposables: Array<{ dispose: () => void }> = [];
    const loader = new THREE.TextureLoader();

    const planeGeo = new THREE.PlaneGeometry(5.6, 3.85);
    const frameOutlineBaseGeo = new THREE.PlaneGeometry(5.76, 4.01);
    const frameEdgeGeo = new THREE.EdgesGeometry(frameOutlineBaseGeo);
    frameOutlineBaseGeo.dispose();
    const brassEdgeMat = new THREE.LineBasicMaterial({
      color: 0xe4cc96,
      transparent: true,
      opacity: 0.72,
    });
    const backPlateGeo = new THREE.PlaneGeometry(5.84, 4.09);
    const backPlateMat = new THREE.MeshBasicMaterial({
      color: 0x120e0b,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    disposables.push(planeGeo, frameEdgeGeo, brassEdgeMat, backPlateGeo, backPlateMat);

    const panelEntries = PANEL_LAYOUTS.map((layout, index) => {
      const group = new THREE.Group();
      group.position.set(layout.x, layout.y, layout.z);
      group.rotation.y = layout.rotY;

      const back = new THREE.Mesh(backPlateGeo, backPlateMat);
      back.position.z = -0.04;
      group.add(back);

      const photoMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
      });

      const src = imagesRef.current[index];
      if (src) {
        loader.load(
          src,
          (tex) => {
            if (disposed) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.generateMipmaps = false;
            tex.minFilter = THREE.LinearFilter;
            photoMat.map = tex;
            photoMat.needsUpdate = true;
            disposables.push(tex);
          },
          undefined,
          () => {
            // Leave tinted fallback plate if image fails
          },
        );
      }

      const photoMesh = new THREE.Mesh(planeGeo, photoMat);
      group.add(photoMesh);

      const outline = new THREE.LineSegments(frameEdgeGeo, brassEdgeMat);
      outline.position.z = 0.03;
      group.add(outline);

      scene.add(group);
      disposables.push(photoMat);

      return { group, photoMat, layout };
    });

    // Subtle floating gold dust specks drifting across depth corridors
    const speckCount = 72;
    const positions = new Float32Array(speckCount * 3);
    const seeds = Array.from({ length: speckCount }, () => [
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 7,
      Math.random() * 18 - 9,
      Math.random() * Math.PI * 2,
    ]);
    const speckGeo = new THREE.BufferGeometry();
    const speckAttr = new THREE.BufferAttribute(positions, 3);
    speckGeo.setAttribute('position', speckAttr);
    const speckMat = new THREE.PointsMaterial({
      color: 0xe4cc96,
      size: 0.055,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(speckGeo, speckMat));
    disposables.push(speckGeo, speckMat);

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      // Center panels into left column on desktop, upper half on mobile
      camera.setViewOffset(
        width,
        height,
        width >= 1024 ? width * 0.2 : 0,
        width >= 1024 ? 0 : height * 0.21,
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

      camera.position.x += (state.camX + mouseX * 0.45 - camera.position.x) * 0.22;
      camera.position.y += (state.camY - mouseY * 0.25 - camera.position.y) * 0.22;
      camera.position.z += (state.camZ - camera.position.z) * 0.22;
      camera.lookAt(state.lookX + mouseX * 0.2, 0, state.camZ - 6.2);

      panelEntries.forEach((entry, idx) => {
        const dist = Math.abs(state.activeProgress - idx);
        const focus = THREE.MathUtils.clamp(1 - dist * 0.75, 0.25, 1);
        entry.photoMat.opacity = focus;
        entry.group.position.y = entry.layout.y + Math.sin(t * 0.7 + idx * 1.4) * 0.08;
      });

      for (let i = 0; i < speckCount; i++) {
        const [bx, by, bz, phase] = seeds[i];
        positions[i * 3] = bx + Math.sin(t * 0.35 + phase) * 0.2;
        positions[i * 3 + 1] = by + Math.cos(t * 0.4 + phase) * 0.2;
        positions[i * 3 + 2] = bz;
      }
      speckAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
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
