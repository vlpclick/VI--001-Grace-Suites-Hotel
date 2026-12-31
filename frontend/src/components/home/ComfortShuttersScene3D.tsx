'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface ComfortShuttersState {
  shutterProgress: number; // 0..2 across 3 comfort photos
}

interface ComfortShuttersScene3DProps {
  stateRef: MutableRefObject<ComfortShuttersState>;
  active: boolean;
  images: readonly string[];
  onUnsupported?: () => void;
}

const SLAT_COUNT = 9;
const PANEL_W = 5.4;
const PANEL_H = 3.9;
const SLAT_GAP = 0;
const SLAT_W = PANEL_W / SLAT_COUNT;

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function createSlicedPlaneGeometry(
  width: number,
  height: number,
  uStart: number,
  uEnd: number,
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  // Standard PlaneGeometry vertex order: top-left (0), top-right (1), bottom-left (2), bottom-right (3)
  uv.setXY(0, uStart, 1);
  uv.setXY(1, uEnd, 1);
  uv.setXY(2, uStart, 0);
  uv.setXY(3, uEnd, 0);
  uv.needsUpdate = true;
  return geo;
}

/**
 * 3D rotating vertical architectural shutter slats transitioning smoothly
 * between the three Comfort photographs on scroll.
 */
export function ComfortShuttersScene3D({
  stateRef,
  active,
  images,
  onUnsupported,
}: ComfortShuttersScene3DProps) {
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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 0, 9.6);

    const disposables: Array<{ dispose: () => void }> = [];
    const loader = new THREE.TextureLoader();

    const loadedTextures: Array<THREE.Texture | null> = imagesRef.current.map(() => null);
    imagesRef.current.forEach((src, index) => {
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
          loadedTextures[index] = tex;
          disposables.push(tex);
        },
        undefined,
        () => {},
      );
    });

    const shutterAssembly = new THREE.Group();
    scene.add(shutterAssembly);

    // Seamless full-bleed plane shown when resting on a photo so no slat seams appear
    const flatGeo = new THREE.PlaneGeometry(PANEL_W, PANEL_H);
    const flatMat = new THREE.MeshBasicMaterial({ color: 0xe6dfd2 });
    const flatMesh = new THREE.Mesh(flatGeo, flatMat);
    shutterAssembly.add(flatMesh);
    disposables.push(flatGeo, flatMat);

    // Brass slat core body material (visible on the turning edge of each louver)
    const coreGeo = new THREE.BoxGeometry(SLAT_W * 0.96, PANEL_H, 0.045);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xc6a15b,
      metalness: 0.65,
      roughness: 0.35,
    });
    disposables.push(coreGeo, coreMat);

    const slats = Array.from({ length: SLAT_COUNT }, (_, i) => {
      const slatGroup = new THREE.Group();
      const centerX = -PANEL_W / 2 + SLAT_W / 2 + i * (SLAT_W + SLAT_GAP);
      slatGroup.position.x = centerX;

      const u0 = i / SLAT_COUNT;
      const u1 = (i + 1) / SLAT_COUNT;

      const sliceGeo = createSlicedPlaneGeometry(SLAT_W, PANEL_H, u0, u1);
      disposables.push(sliceGeo);

      const core = new THREE.Mesh(coreGeo, coreMat);
      slatGroup.add(core);

      const frontMat = new THREE.MeshBasicMaterial({ color: 0xe6dfd2 });
      const frontMesh = new THREE.Mesh(sliceGeo, frontMat);
      frontMesh.position.z = 0.025;
      slatGroup.add(frontMesh);

      const backMat = new THREE.MeshBasicMaterial({ color: 0xe6dfd2 });
      const backMesh = new THREE.Mesh(sliceGeo, backMat);
      backMesh.position.z = -0.025;
      backMesh.rotation.y = Math.PI;
      slatGroup.add(backMesh);

      disposables.push(frontMat, backMat);
      shutterAssembly.add(slatGroup);

      return { slatGroup, frontMat, backMat, index: i };
    });

    scene.add(new THREE.AmbientLight(0xfff4de, 1.4));
    const dirLight = new THREE.DirectionalLight(0xffe6b0, 1.6);
    dirLight.position.set(4, 5, 6);
    scene.add(dirLight);

    const updateSize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height);
      const aspect = width / Math.max(height, 1);
      camera.aspect = aspect;
      // Fit the rotating shutter panel tightly inside its stage with minimal margin
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const fitHeight = (PANEL_H * 1.05) / (2 * tanHalfFov);
      const fitWidth = (PANEL_W * 1.04) / (2 * tanHalfFov * aspect);
      camera.position.z = Math.max(fitHeight, fitWidth);
      camera.clearViewOffset();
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

    let currentProgress = stateRef.current.shutterProgress;
    let rafId = 0;

    const applyTexture = (mat: THREE.MeshBasicMaterial, tex: THREE.Texture | null) => {
      if (tex && mat.map !== tex) {
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
      }
    };

    const renderFrame = () => {
      rafId = requestAnimationFrame(renderFrame);
      if (!activeRef.current || document.hidden) return;

      const targetP = stateRef.current.shutterProgress;
      currentProgress += (targetP - currentProgress) * 0.24;

      shutterAssembly.rotation.y = mouseX * 0.08;
      shutterAssembly.rotation.x = -mouseY * 0.05;

      // Show a seamless single plane at rest (0, 1, 2); reveal 3D louvers while flipping
      const restIndex =
        currentProgress <= 0.015
          ? 0
          : currentProgress >= 0.985 && currentProgress <= 1.015
            ? 1
            : currentProgress >= 1.985
              ? 2
              : -1;

      if (restIndex !== -1) {
        flatMesh.visible = true;
        applyTexture(flatMat, loadedTextures[restIndex] ?? loadedTextures[0]);
        slats.forEach((slat) => {
          slat.slatGroup.visible = false;
        });
      } else {
        flatMesh.visible = false;
        const inSecondFlip = currentProgress > 1;
        const phase = inSecondFlip ? currentProgress - 1 : currentProgress;

        slats.forEach((slat) => {
          slat.slatGroup.visible = true;
          const delay = (slat.index / Math.max(SLAT_COUNT - 1, 1)) * 0.34;
          const localT = smoothstep((phase - delay) / 0.66);

          if (!inSecondFlip) {
            applyTexture(slat.frontMat, loadedTextures[0]);
            applyTexture(slat.backMat, loadedTextures[1] ?? loadedTextures[0]);
            slat.slatGroup.rotation.y = localT * Math.PI;
          } else {
            applyTexture(slat.frontMat, loadedTextures[2] ?? loadedTextures[0]);
            applyTexture(slat.backMat, loadedTextures[1] ?? loadedTextures[0]);
            slat.slatGroup.rotation.y = Math.PI + localT * Math.PI;
          }
        });
      }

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
