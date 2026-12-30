'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface GallerySilkState {
  camX: number;
  camZ: number;
  activeIndex: number;
}

interface GallerySilkScene3DProps {
  stateRef: MutableRefObject<GallerySilkState>;
  active: boolean;
  images: readonly string[];
  onUnsupported?: () => void;
}

const SILK_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform vec2 uPointerLocal;
  uniform float uRipple;
  varying vec2 vUv;
  varying float vCrease;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Pinned at top edge (uv.y == 1.0); free to flow toward bottom
    float weight = pow(1.0 - uv.y, 1.35);

    // Ambient curtain sway
    float breeze =
      sin(pos.x * 1.9 + uTime * 1.35 + uPhase) * 0.07 +
      cos(uv.y * 2.2 - uTime * 1.05 + uPhase) * 0.045;

    // Concentric silk ripple around pointer
    float dist = distance(uv, uPointerLocal);
    float rippleWave = sin(dist * 12.0 - uTime * 6.5) * exp(-dist * 3.4) * uRipple * 0.22;

    float zOffset = (breeze + rippleWave) * weight;
    pos.z += zOffset;
    vCrease = zOffset;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SILK_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uFocus;
  varying vec2 vUv;
  varying float vCrease;

  void main() {
    vec3 fallback = mix(vec3(0.78, 0.74, 0.67), vec3(0.89, 0.85, 0.78), vUv.y);
    vec3 color = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : fallback;

    // Subtle silk sheen on curved folds
    color += vec3(0.06, 0.05, 0.03) * clamp(vCrease * 3.0, -0.4, 0.8);
    color = mix(color * 0.72, color, uFocus);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const SILK_POSITIONS = [
  { x: -4.65, y: 0.2 },
  { x: -1.55, y: -0.25 },
  { x: 1.55, y: 0.25 },
  { x: 4.65, y: -0.15 },
] as const;

/**
 * Renders Grace Suites' four gallery photos as hanging Three.js silk banners
 * pinned to brass rods, rippling softly in response to pointer movement.
 */
export function GallerySilkScene3D({
  stateRef,
  active,
  images,
  onUnsupported,
}: GallerySilkScene3DProps) {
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
    renderer.domElement.className = 'pointer-events-none block h-full w-full';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    camera.position.set(0, 0, 9.8);

    const disposables: Array<{ dispose: () => void }> = [];
    const loader = new THREE.TextureLoader();

    const silkGeo = new THREE.PlaneGeometry(2.55, 3.25, 20, 26);
    const rodGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.75, 16);
    const brassMat = new THREE.MeshBasicMaterial({ color: 0xa88a56 });
    disposables.push(silkGeo, rodGeo, brassMat);

    // Top horizontal gallery rail
    const railGeo = new THREE.CylinderGeometry(0.015, 0.015, 16, 12);
    const rail = new THREE.Mesh(railGeo, brassMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.y = 3.2;
    scene.add(rail);
    disposables.push(railGeo);

    const banners = SILK_POSITIONS.map((pos, index) => {
      const group = new THREE.Group();
      group.position.set(pos.x, pos.y, 0);

      const uniforms = {
        uMap: { value: null as THREE.Texture | null },
        uHasMap: { value: 0 },
        uTime: { value: 0 },
        uPhase: { value: index * 1.45 },
        uPointerLocal: { value: new THREE.Vector2(0.5, 0.5) },
        uRipple: { value: 0 },
        uFocus: { value: 1 },
      };

      const src = imagesRef.current[index];
      if (src) {
        loader.load(
          src,
          (tex) => {
            if (disposed) {
              tex.dispose();
              return;
            }
            tex.generateMipmaps = false;
            tex.minFilter = THREE.LinearFilter;
            uniforms.uMap.value = tex;
            uniforms.uHasMap.value = 1;
            disposables.push(tex);
          },
          undefined,
          () => {},
        );
      }

      const shaderMat = new THREE.ShaderMaterial({
        vertexShader: SILK_VERTEX_SHADER,
        fragmentShader: SILK_FRAGMENT_SHADER,
        uniforms,
        side: THREE.DoubleSide,
      });

      const clothMesh = new THREE.Mesh(silkGeo, shaderMat);
      group.add(clothMesh);

      const rod = new THREE.Mesh(rodGeo, brassMat);
      rod.rotation.z = Math.PI / 2;
      rod.position.y = 1.66;
      group.add(rod);

      // Hang cord cleanly from top rail (world y = 3.2) down to top brass rod (local y = 1.66)
      const cordLen = Math.max(0.25, 3.2 - pos.y - 1.66);
      const cordGeo = new THREE.CylinderGeometry(0.008, 0.008, cordLen, 8);
      const cord = new THREE.Mesh(cordGeo, brassMat);
      cord.position.y = 1.66 + cordLen / 2;
      group.add(cord);

      scene.add(group);
      disposables.push(shaderMat, cordGeo);

      return { group, clothMesh, uniforms, index };
    });

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      camera.setViewOffset(
        width,
        height,
        0,
        width >= 768 ? height * 0.04 : height * 0.14,
        width,
        height,
      );
      camera.updateProjectionMatrix();
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(host);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    let rippleImpulse = 0;
    let pointerDirty = false;
    let lastHitIdx = -1;
    const lastHitUv = new THREE.Vector2(0.5, 0.5);

    const handlePointerMove = (e: PointerEvent) => {
      if (!activeRef.current) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      rippleImpulse = 1;
      pointerDirty = true;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!activeRef.current || document.hidden) return;

      const t = (now - startTime) * 0.001;
      const state = stateRef.current;

      camera.position.x += (state.camX - camera.position.x) * 0.22;
      camera.position.z += (state.camZ - camera.position.z) * 0.22;
      camera.lookAt(camera.position.x * 0.85, 0, 0);

      rippleImpulse *= 0.94;
      if (pointerDirty) {
        pointerDirty = false;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(banners.map((b) => b.clothMesh));
        const hitObj = hits[0]?.object;
        const hitUv = hits[0]?.uv;
        const found = banners.findIndex((b) => b.clothMesh === hitObj);
        lastHitIdx = found;
        if (hitUv) lastHitUv.copy(hitUv);
      }

      banners.forEach((b) => {
        b.uniforms.uTime.value = t;
        const focusTarget = b.index === state.activeIndex ? 1.0 : 0.72;
        b.uniforms.uFocus.value += (focusTarget - b.uniforms.uFocus.value) * 0.16;

        if (b.index === lastHitIdx) {
          b.uniforms.uPointerLocal.value.lerp(lastHitUv, 0.35);
          b.uniforms.uRipple.value = Math.max(b.uniforms.uRipple.value * 0.9, rippleImpulse);
        } else {
          b.uniforms.uRipple.value *= 0.92;
        }
      });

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
