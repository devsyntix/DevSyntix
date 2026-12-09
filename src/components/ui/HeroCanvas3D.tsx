"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { subscribeLayoutResize, subscribeScroll } from "@/lib/scroll";
import {
  HOLOGRAM_SERVICE_MAP,
  ServiceHologramId,
} from "@/components/ui/hologram/types";
import {
  createIsometricFloorMaterial,
  createParticleMorphMaterial,
} from "@/components/ui/hologram/shaders";
import {
  buildGlassPedestal,
  buildHologramAssemblies,
  HOLOGRAM_PARTICLE_COUNT,
  HologramResourcePool,
} from "@/components/ui/hologram/models";

export type HologramAssemblyPhase = "idle" | "dissolving" | "printing";

export interface HeroCanvas3DProps {
  activeService?: ServiceHologramId;
  onAssemblyPhaseChange?: (phase: HologramAssemblyPhase) => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export default function HeroCanvas3D({
  activeService = "saas",
  onAssemblyPhaseChange,
}: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeServiceRef = useRef<ServiceHologramId>(activeService);
  const phaseCallbackRef = useRef(onAssemblyPhaseChange);
  const triggerTransitionRef = useRef<((nextId: ServiceHologramId) => void) | null>(
    null
  );

  useEffect(() => {
    phaseCallbackRef.current = onAssemblyPhaseChange;
  }, [onAssemblyPhaseChange]);

  useEffect(() => {
    if (activeService !== activeServiceRef.current) {
      activeServiceRef.current = activeService;
      triggerTransitionRef.current?.(activeService);
    }
  }, [activeService]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect WebGL support cleanly
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) return;
    } catch {
      return;
    }

    let animationFrameId: number | null = null;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let heroSectionHeight = Math.max(window.innerHeight, height);
    let scrollProgress = 0;
    let isInViewport = true;
    let isPageVisible = document.visibilityState === "visible";

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const pool: HologramResourcePool = {
      geometries: [],
      materials: [],
      textures: [],
    };

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      width / Math.max(height, 1),
      0.1,
      100
    );
    camera.position.set(0, 1.55, 6.4);
    camera.lookAt(0, 0.68, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    // Master placement group (shifts stage right on desktop, centers on mobile)
    const stageMasterGroup = new THREE.Group();
    scene.add(stageMasterGroup);

    const turntableRig = new THREE.Group();
    stageMasterGroup.add(turntableRig);

    const updateResponsivePlacement = () => {
      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop) {
        const aspect = width / Math.max(height, 1);
        const scale = window.innerWidth < 1240 ? 0.82 : 0.9;
        stageMasterGroup.position.set(
          THREE.MathUtils.clamp(aspect * 0.84, 1.05, 1.65),
          -0.12,
          0
        );
        stageMasterGroup.scale.setScalar(scale);
      } else {
        stageMasterGroup.position.set(0, -0.35, 0);
        stageMasterGroup.scale.setScalar(0.86);
      }
    };
    updateResponsivePlacement();

    // Volumetric Isometric Grid Floor beneath the glass pedestal
    const floorGeo = new THREE.PlaneGeometry(11.5, 11.5);
    floorGeo.rotateX(-Math.PI / 2);
    pool.geometries.push(floorGeo);

    const floorMat = createIsometricFloorMaterial();
    pool.materials.push(floorMat);

    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.18;
    turntableRig.add(floorMesh);

    // Glass Pedestal & Upward Projection Cone
    const pedestal = buildGlassPedestal(pool);
    turntableRig.add(pedestal.group);

    // Laser-Print Clipping Planes (wireframe prints first, solid glassmorphism trails behind)
    const wireClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
    const solidClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);

    const hologramPivot = new THREE.Group();
    turntableRig.add(hologramPivot);

    const assemblies = buildHologramAssemblies(wireClipPlane, solidClipPlane, pool);
    for (const key of Object.keys(assemblies) as ServiceHologramId[]) {
      hologramPivot.add(assemblies[key].group);
    }

    // Horizontal Laser Scan Ring that rises during hologram assembly
    const scanRingGroup = new THREE.Group();
    hologramPivot.add(scanRingGroup);

    const scanFrameGeo = new THREE.RingGeometry(0.95, 1.04, 4);
    scanFrameGeo.rotateZ(Math.PI / 4);
    scanFrameGeo.rotateX(-Math.PI / 2);
    pool.geometries.push(scanFrameGeo);

    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pool.materials.push(scanRingMat);

    const scanRingMesh = new THREE.Mesh(scanFrameGeo, scanRingMat);
    scanRingGroup.add(scanRingMesh);

    const scanPlaneGeo = new THREE.PlaneGeometry(2.1, 2.1);
    scanPlaneGeo.rotateX(-Math.PI / 2);
    pool.geometries.push(scanPlaneGeo);

    const scanPlaneMat = new THREE.MeshBasicMaterial({
      color: 0x29d8ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pool.materials.push(scanPlaneMat);
    scanRingGroup.add(new THREE.Mesh(scanPlaneGeo, scanPlaneMat));

    // Custom Vertex-Morphing Particle System (Points + ShaderMaterial)
    const initialSamples = assemblies[activeServiceRef.current].particleSamples;
    const posFromArray = new Float32Array(initialSamples);
    const posToArray = new Float32Array(initialSamples);
    const seedArray = new Float32Array(HOLOGRAM_PARTICLE_COUNT * 3);

    for (let i = 0; i < HOLOGRAM_PARTICLE_COUNT; i++) {
      seedArray[i * 3] = Math.random();
      seedArray[i * 3 + 1] = Math.random();
      seedArray[i * 3 + 2] = Math.random();
    }

    const morphGeo = new THREE.BufferGeometry();
    const posFromAttr = new THREE.BufferAttribute(posFromArray, 3);
    const posToAttr = new THREE.BufferAttribute(posToArray, 3);
    morphGeo.setAttribute("position", posFromAttr);
    morphGeo.setAttribute("aTargetPos", posToAttr);
    morphGeo.setAttribute("aSeed", new THREE.BufferAttribute(seedArray, 3));
    pool.geometries.push(morphGeo);

    const morphMat = createParticleMorphMaterial();
    morphMat.uniforms.uPixelRatio.value = pixelRatio;
    pool.materials.push(morphMat);

    const morphPoints = new THREE.Points(morphGeo, morphMat);
    hologramPivot.add(morphPoints);

    // Orbital Swirling Cyan Data Stream Ring (revolving around the hologram)
    const orbitalCount = 340;
    const orbitalPositions = new Float32Array(orbitalCount * 3);
    for (let i = 0; i < orbitalCount; i++) {
      const t = (i / orbitalCount) * Math.PI * 2;
      const radius = 1.48 + Math.sin(t * 3.0) * 0.14 + (Math.random() - 0.5) * 0.14;
      const heightWave = Math.sin(t * 2.0 + 0.6) * 0.24 + (Math.random() - 0.5) * 0.08;
      orbitalPositions[i * 3] = Math.cos(t) * radius;
      orbitalPositions[i * 3 + 1] = 0.96 + heightWave;
      orbitalPositions[i * 3 + 2] = Math.sin(t) * radius;
    }
    const orbitalGeo = new THREE.BufferGeometry();
    orbitalGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(orbitalPositions, 3)
    );
    pool.geometries.push(orbitalGeo);

    const orbitalMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.036,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pool.materials.push(orbitalMat);

    const orbitalStream = new THREE.Points(orbitalGeo, orbitalMat);
    orbitalStream.rotation.z = 0.22;
    orbitalStream.rotation.x = -0.14;
    hologramPivot.add(orbitalStream);

    // Studio & Volumetric Specular Lighting
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    keyLight.position.set(3.5, 6.5, 4.5);
    scene.add(keyLight);

    const pedestalEmitterLight = new THREE.PointLight(0x29d8ff, 10, 12);
    pedestalEmitterLight.position.set(0, 0.35, 0);
    turntableRig.add(pedestalEmitterLight);

    const pointerReflectLight = new THREE.PointLight(0x7dd3fc, 8, 12);
    pointerReflectLight.position.set(1.2, 1.4, 2.0);
    turntableRig.add(pointerReflectLight);

    const ambientLight = new THREE.AmbientLight(0x0c1e36, 1.45);
    scene.add(ambientLight);

    // Pointer Interaction State (Smooth Lerp Turntable + Volumetric Reflection Shift)
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!isInViewport || !isPageVisible || prefersReducedMotion) return;
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetPointerX = THREE.MathUtils.clamp(nx, -0.5, 0.5);
      targetPointerY = THREE.MathUtils.clamp(ny, -0.5, 0.5);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Assembly State Machine
    let displayedService: ServiceHologramId = activeServiceRef.current;
    let pendingTargetService: ServiceHologramId = activeServiceRef.current;
    let isTransitioning = !prefersReducedMotion;
    let transitionElapsed = 0;
    const TRANSITION_DURATION = prefersReducedMotion ? 0 : 1.5;
    let introOnly = true;
    let lastReportedPhase: HologramAssemblyPhase = prefersReducedMotion
      ? "idle"
      : "printing";

    const reportPhase = (phase: HologramAssemblyPhase) => {
      if (phase !== lastReportedPhase) {
        lastReportedPhase = phase;
        phaseCallbackRef.current?.(phase);
      }
    };

    if (!prefersReducedMotion) {
      reportPhase("printing");
    }

    const startServiceTransition = (nextId: ServiceHologramId) => {
      if (prefersReducedMotion) {
        for (const key of Object.keys(assemblies) as ServiceHologramId[]) {
          assemblies[key].group.visible = key === nextId;
        }
        displayedService = nextId;
        pendingTargetService = nextId;
        isTransitioning = false;
        const spec = HOLOGRAM_SERVICE_MAP[nextId];
        morphMat.uniforms.uColorPrimary.value.setHex(spec.accentHex);
        morphMat.uniforms.uColorSecondary.value.setHex(spec.secondaryHex);
        floorMat.uniforms.uAccent.value.setHex(spec.accentHex);
        pedestal.beamMat.uniforms.uColor.value.setHex(spec.accentHex);
        posFromArray.set(assemblies[nextId].particleSamples);
        posToArray.set(assemblies[nextId].particleSamples);
        posFromAttr.needsUpdate = true;
        posToAttr.needsUpdate = true;
        reportPhase("idle");
        renderFrame(0);
        return;
      }

      // Snapshot current live morphed particle positions as new source
      const liveMorph = smoothstep(0.14, 0.72, transitionElapsed / Math.max(TRANSITION_DURATION, 0.001));
      const tVal = isTransitioning ? liveMorph : 1;
      for (let i = 0; i < HOLOGRAM_PARTICLE_COUNT * 3; i++) {
        posFromArray[i] = THREE.MathUtils.lerp(posFromArray[i], posToArray[i], tVal);
      }
      posToArray.set(assemblies[nextId].particleSamples);
      posFromAttr.needsUpdate = true;
      posToAttr.needsUpdate = true;

      pendingTargetService = nextId;
      isTransitioning = true;
      introOnly = false;
      transitionElapsed = 0;
      reportPhase("dissolving");
    };

    triggerTransitionRef.current = startServiceTransition;

    // Scroll & Resize Synchronization
    const refreshBounds = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      heroSectionHeight = Math.max(
        document.getElementById("home")?.offsetHeight ?? window.innerHeight,
        420
      );
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      updateResponsivePlacement();
    };

    const unsubResize = subscribeLayoutResize(() => {
      refreshBounds();
      if (!isInViewport || prefersReducedMotion) {
        renderFrame(0);
      }
    });

    const unsubScroll = subscribeScroll(({ scrollY }) => {
      scrollProgress = THREE.MathUtils.clamp(
        scrollY / Math.max(heroSectionHeight * 0.85, 1),
        0,
        1
      );
      if (prefersReducedMotion) {
        renderFrame(0);
      }
    });

    // THREE.Timer (modern r183+ replacement for deprecated THREE.Clock)
    const timer = new THREE.Timer();
    timer.connect(document);

    const worldPivotPos = new THREE.Vector3();

    const renderFrame = (delta: number) => {
      const elapsedTime = timer.getElapsed();

      // Smooth pointer turntable follow
      currentPointerX += (targetPointerX - currentPointerX) * 0.06;
      currentPointerY += (targetPointerY - currentPointerY) * 0.06;

      // Scroll choreography: flatten pedestal & scatter hologram panels into floating cards
      const scrollEase = prefersReducedMotion ? 0 : scrollProgress;
      const scatterEase = smoothstep(0.05, 0.92, scrollEase);

      const baseYaw = -0.46;
      const basePitch = 0.04;
      const idleOrbit = prefersReducedMotion
        ? 0
        : Math.sin(elapsedTime * 0.45) * 0.055;

      turntableRig.rotation.y =
        THREE.MathUtils.lerp(baseYaw, 0, scatterEase) +
        idleOrbit * (1 - scatterEase) +
        currentPointerX * 0.55;
      turntableRig.rotation.x =
        THREE.MathUtils.lerp(basePitch, -0.14, scatterEase) +
        currentPointerY * 0.25;

      // Flatten glass pedestal smoothly and dissolve into the full-width DOM section divider
      const pedestalFade = 1 - smoothstep(0.22, 0.74, scrollEase);
      pedestal.group.scale.set(
        1 + scatterEase * 0.55,
        Math.max(0.08, 1 - scatterEase * 0.92),
        1 + scatterEase * 0.25
      );
      pedestal.group.position.y = -scatterEase * 0.38;
      pedestal.beamMat.uniforms.uTime.value = elapsedTime;
      pedestal.beamMat.uniforms.uIntensity.value = Math.max(0, 1 - scrollEase * 1.4);
      pedestal.outerGlassMat.opacity = 0.88 * pedestalFade;
      pedestal.corePlateMat.opacity = 0.92 * pedestalFade;
      pedestal.corePlateMat.emissiveIntensity = 0.72 * pedestalFade;
      pedestal.rimLineMat.opacity = 0.82 * pedestalFade;

      // Floor reflection grid responds to cursor & fades cleanly before bottom edge
      floorMat.uniforms.uTime.value = elapsedTime;
      floorMat.uniforms.uPointer.value.set(currentPointerX, currentPointerY);
      floorMat.uniforms.uFlatten.value = scatterEase;
      floorMat.uniforms.uOpacity.value = 1 - smoothstep(0.2, 0.72, scrollEase);

      pointerReflectLight.position.set(
        currentPointerX * 4.5,
        1.45 - currentPointerY * 1.1,
        2.1 + currentPointerY * 1.4
      );

      // Update Particle Assembly & Laser-Print State Machine
      let wireCutoffLocal = 10;
      let solidCutoffLocal = 10;
      let scanRingOpacity = 0;
      let scanRingY = 0;

      if (isTransitioning && !prefersReducedMotion) {
        transitionElapsed = Math.min(TRANSITION_DURATION, transitionElapsed + delta);
        const u = transitionElapsed / TRANSITION_DURATION;

        if (introOnly) {
          // Fast initial laser-print entrance on page load
          const scanT = smoothstep(0.05, 0.88, u);
          const sweepY = THREE.MathUtils.lerp(0.05, 2.05, scanT);
          wireCutoffLocal = sweepY;
          solidCutoffLocal = sweepY - 0.36;
          scanRingY = sweepY;
          scanRingOpacity = Math.sin(Math.PI * smoothstep(0.02, 0.95, u)) * 0.85;
          morphMat.uniforms.uMorph.value = 1;
          morphMat.uniforms.uSwirl.value = (1 - scanT) * 0.35;
          reportPhase(u < 0.95 ? "printing" : "idle");
        } else {
          // Full dock-click sequence: Dissolve -> Swirl -> Wireframe Laser-Print -> Solid Glass
          const dissolvePhase = u < 0.36;
          if (dissolvePhase) {
            reportPhase("dissolving");
            const dissolveDown = 1 - smoothstep(0.0, 0.3, u);
            const dropY = THREE.MathUtils.lerp(0.0, 2.05, dissolveDown);
            wireCutoffLocal = dropY;
            solidCutoffLocal = dropY - 0.3;
          } else {
            reportPhase("printing");
            if (displayedService !== pendingTargetService) {
              for (const key of Object.keys(assemblies) as ServiceHologramId[]) {
                assemblies[key].group.visible = key === pendingTargetService;
              }
              displayedService = pendingTargetService;

              const spec = HOLOGRAM_SERVICE_MAP[pendingTargetService];
              morphMat.uniforms.uColorPrimary.value.setHex(spec.accentHex);
              morphMat.uniforms.uColorSecondary.value.setHex(spec.secondaryHex);
              floorMat.uniforms.uAccent.value.setHex(spec.accentHex);
              pedestal.beamMat.uniforms.uColor.value.setHex(spec.accentHex);
              pedestalEmitterLight.color.setHex(spec.accentHex);
            }

            const printT = smoothstep(0.38, 0.96, u);
            const sweepY = THREE.MathUtils.lerp(0.05, 2.1, printT);
            wireCutoffLocal = sweepY;
            solidCutoffLocal = sweepY - 0.38;
            scanRingY = sweepY;
            scanRingOpacity = Math.sin(Math.PI * smoothstep(0.36, 0.96, u)) * 0.95;
          }

          const morphT = easeInOutCubic(smoothstep(0.14, 0.72, u));
          const swirlBell = Math.sin(Math.PI * smoothstep(0.0, 0.84, u));
          morphMat.uniforms.uMorph.value = morphT;
          morphMat.uniforms.uSwirl.value = swirlBell;
        }

        if (u >= 1) {
          isTransitioning = false;
          introOnly = false;
          morphMat.uniforms.uMorph.value = 1;
          morphMat.uniforms.uSwirl.value = 0;
          wireCutoffLocal = 10;
          solidCutoffLocal = 10;
          scanRingOpacity = 0;
          reportPhase("idle");
        }
      } else {
        morphMat.uniforms.uMorph.value = 1;
        morphMat.uniforms.uSwirl.value = 0;
      }

      // Compute world clipping planes cleanly unless scroll scatter is active
      hologramPivot.updateWorldMatrix(true, false);
      hologramPivot.getWorldPosition(worldPivotPos);
      if (scrollEase > 0.04 || !isTransitioning) {
        wireClipPlane.constant = 25;
        solidClipPlane.constant = 25;
      } else {
        const scaleY = stageMasterGroup.scale.y;
        wireClipPlane.constant = worldPivotPos.y + wireCutoffLocal * scaleY;
        solidClipPlane.constant = worldPivotPos.y + solidCutoffLocal * scaleY;
      }

      scanRingGroup.position.y = scanRingY;
      scanRingMat.opacity = scanRingOpacity * (1 - scrollEase);
      scanPlaneMat.opacity = scanRingOpacity * 0.16 * (1 - scrollEase);

      // Particle morph & orbital ring animation
      morphMat.uniforms.uTime.value = elapsedTime;
      morphMat.uniforms.uScrollBreak.value = scatterEase;

      if (!prefersReducedMotion) {
        const swirlSpeed = 0.36 + morphMat.uniforms.uSwirl.value * 2.2;
        orbitalStream.rotation.y += delta * swirlSpeed;
      }
      orbitalStream.scale.setScalar(1 + scatterEase * 0.65);
      orbitalMat.opacity = 0.72 * (1 - scrollEase * 0.75);

      // Apply scroll scatter to each panel of the active hologram assembly
      const currentAssembly = assemblies[displayedService];
      currentAssembly.parts.forEach((part, idx) => {
        const hoverBob = prefersReducedMotion
          ? 0
          : Math.sin(elapsedTime * 1.3 + idx * 1.1) * 0.024 * (1 - scatterEase);

        part.group.position.set(
          THREE.MathUtils.lerp(part.basePos.x, part.scatterPos.x, scatterEase),
          THREE.MathUtils.lerp(part.basePos.y, part.scatterPos.y, scatterEase) +
            hoverBob,
          THREE.MathUtils.lerp(part.basePos.z, part.scatterPos.z, scatterEase)
        );
        part.group.rotation.set(
          THREE.MathUtils.lerp(part.baseRot.x, part.scatterRot.x, scatterEase),
          THREE.MathUtils.lerp(part.baseRot.y, part.scatterRot.y, scatterEase),
          THREE.MathUtils.lerp(part.baseRot.z, part.scatterRot.z, scatterEase)
        );
      });

      const scrollFade = 1 - smoothstep(0.65, 1.0, scrollEase) * 0.75;
      for (const mat of currentAssembly.wireMats) {
        mat.opacity = 0.82 * scrollFade;
      }
      for (const mat of currentAssembly.solidMats) {
        if (mat instanceof THREE.MeshBasicMaterial) {
          mat.opacity = 0.96 * scrollFade;
        } else if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.opacity = 0.54 * scrollFade;
        } else if (mat instanceof THREE.MeshStandardMaterial) {
          mat.opacity = 0.75 * scrollFade;
        }
      }

      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const animate = (timestamp?: number) => {
      if (!isInViewport || !isPageVisible || prefersReducedMotion) {
        animationFrameId = null;
        return;
      }
      animationFrameId = window.requestAnimationFrame(animate);
      timer.update(timestamp);
      const delta = Math.min(timer.getDelta(), 0.08);
      renderFrame(delta);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        renderFrame(0);
        return;
      }
      if (isInViewport && isPageVisible && animationFrameId === null) {
        timer.update();
        timer.getDelta();
        animationFrameId = window.requestAnimationFrame(animate);
      }
    };

    // Pause WebGL when offscreen
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          isInViewport = entry.isIntersecting;
          if (isInViewport && isPageVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0 }
      );
      observer.observe(container);
    }

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === "visible";
      if (isInViewport && isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const handleMotionChange = () => {
      prefersReducedMotion = motionQuery.matches;
      if (prefersReducedMotion) {
        stopLoop();
        isTransitioning = false;
        reportPhase("idle");
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    timer.update();
    renderFrame(0);
    startLoop();

    return () => {
      triggerTransitionRef.current = null;
      stopLoop();
      timer.disconnect();
      timer.dispose();
      observer?.disconnect();
      unsubResize();
      unsubScroll();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("pointermove", handlePointerMove);

      if (
        container &&
        renderer.domElement &&
        renderer.domElement.parentNode === container
      ) {
        container.removeChild(renderer.domElement);
      }

      for (const tex of pool.textures) tex.dispose();
      for (const geo of pool.geometries) geo.dispose();
      for (const mat of pool.materials) mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full pointer-events-none overflow-hidden"
      aria-hidden="true"
    />
  );
}
