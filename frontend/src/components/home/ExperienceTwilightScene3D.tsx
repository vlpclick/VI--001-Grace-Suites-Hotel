'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export interface ExperienceTwilightState {
  twilight: number; // 0 (daylight) -> 1 (twilight)
}

interface ExperienceTwilightScene3DProps {
  stateRef: MutableRefObject<ExperienceTwilightState>;
  active: boolean;
  onUnsupported?: () => void;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uTwilight;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec3 fallbackDay = mix(vec3(0.18, 0.16, 0.13), vec3(0.58, 0.50, 0.36), vUv.y);
    vec3 texColor = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : fallbackDay;

    // Brightened crisp daylight grade
    vec3 dayGrade = texColor * vec3(1.16, 1.13, 1.08) + vec3(0.05, 0.04, 0.02) * vUv.y;

    // Warm facade windows & signage boost while darkening evening sky
    float luma = dot(texColor, vec3(0.299, 0.587, 0.114));
    float warmthMask = smoothstep(0.42, 0.88, luma);
    float skyMask = smoothstep(0.45, 0.95, vUv.y);

    vec3 duskCool = texColor * vec3(0.44, 0.48, 0.68);
    vec3 twilightSkyTint = mix(duskCool, vec3(0.04, 0.05, 0.11), skyMask * 0.55);
    vec3 warmLit = vec3(1.0, 0.78, 0.42) * warmthMask * (0.48 + 0.06 * sin(uTime * 1.4));
    vec3 twilightGrade = twilightSkyTint + warmLit;

    vec3 finalColor = mix(dayGrade, twilightGrade, uTwilight);

    // Subtle edge vignette
    float dist = distance(vUv, vec2(0.5, 0.5));
    finalColor *= 1.0 - smoothstep(0.45, 0.82, dist) * 0.25;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function createStarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 244, 212, 1)');
    grad.addColorStop(0.4, 'rgba(228, 204, 150, 0.5)');
    grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Three.js GLSL shader showcase shifting Grace Suites' building facade smoothly
 * from bright daytime ambience to glowing evening twilight on scroll.
 */
export function ExperienceTwilightScene3D({
  stateRef,
  active,
  onUnsupported,
}: ExperienceTwilightScene3DProps) {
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
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0, 8.6);

    const disposables: Array<{ dispose: () => void }> = [];

    const uniforms = {
      uMap: { value: null as THREE.Texture | null },
      uHasMap: { value: 0 },
      uTwilight: { value: 0 },
      uTime: { value: 0 },
    };

    const loader = new THREE.TextureLoader();
    loader.load(
      '/images/gallery/695461274.jpg',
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

    const group = new THREE.Group();
    scene.add(group);

    const planeGeo = new THREE.PlaneGeometry(4.6, 5.1);
    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });
    group.add(new THREE.Mesh(planeGeo, shaderMat));

    const frameBaseGeo = new THREE.PlaneGeometry(4.78, 5.28);
    const frameEdgeGeo = new THREE.EdgesGeometry(frameBaseGeo);
    frameBaseGeo.dispose();
    const frameEdgeMat = new THREE.LineBasicMaterial({
      color: 0xe4cc96,
      transparent: true,
      opacity: 0.65,
    });
    const frame = new THREE.LineSegments(frameEdgeGeo, frameEdgeMat);
    frame.position.z = 0.04;
    group.add(frame);

    // Evening gold starlight particles emerging as twilight sets in
    const starCount = 70;
    const starPos = new Float32Array(starCount * 3);
    const starSeeds = Array.from({ length: starCount }, () => [
      (Math.random() - 0.5) * 9.5,
      (Math.random() - 0.5) * 7.5,
      (Math.random() - 0.5) * 2.5 - 0.6,
      Math.random() * Math.PI * 2,
    ]);
    const starGeo = new THREE.BufferGeometry();
    const starAttr = new THREE.BufferAttribute(starPos, 3);
    starGeo.setAttribute('position', starAttr);
    const starTex = createStarTexture();
    const starMat = new THREE.PointsMaterial({
      map: starTex,
      size: 0.14,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    disposables.push(planeGeo, shaderMat, frameEdgeGeo, frameEdgeMat, starGeo, starTex, starMat);

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      camera.setViewOffset(
        width,
        height,
        width >= 1024 ? -width * 0.21 : 0,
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
    let currentTwilight = stateRef.current.twilight;
    let rafId = 0;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!activeRef.current || document.hidden) return;

      const t = (now - startTime) * 0.001;
      currentTwilight += (stateRef.current.twilight - currentTwilight) * 0.24;

      uniforms.uTwilight.value = currentTwilight;
      uniforms.uTime.value = t;
      starMat.opacity = 0.15 + currentTwilight * 0.72;

      group.rotation.y = mouseX * 0.12;
      group.rotation.x = -mouseY * 0.08;
      group.position.y = Math.sin(t * 0.65) * 0.06;

      for (let i = 0; i < starCount; i++) {
        const [bx, by, bz, phase] = starSeeds[i];
        starPos[i * 3] = bx + Math.sin(t * 0.3 + phase) * 0.18;
        starPos[i * 3 + 1] = by + Math.cos(t * 0.4 + phase) * 0.18;
        starPos[i * 3 + 2] = bz;
      }
      starAttr.needsUpdate = true;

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
