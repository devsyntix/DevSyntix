"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { subscribeLayoutResize, subscribeScroll } from "@/lib/scroll";

export interface HeroCanvas3DProps {
  activeLayer?: number | null;
}

interface LayerTheme {
  accentHex: number;
  tintHex: number;
  baseY: number;
}

const LAYER_THEMES: LayerTheme[] = [
  // 0: Experience UI (Top - Cyan)
  { accentHex: 0x29d8ff, tintHex: 0x0b2a3c, baseY: 1.02 },
  // 1: API & Multi-Tenant Core (Upper Mid - Indigo)
  { accentHex: 0x6366f1, tintHex: 0x16193b, baseY: 0.34 },
  // 2: AI Agents & Automation (Lower Mid - Violet)
  { accentHex: 0xaf52de, tintHex: 0x28133b, baseY: -0.34 },
  // 3: Edge Cloud & CI/CD (Bottom - Electric Blue)
  { accentHex: 0x0071e3, tintHex: 0x081e3d, baseY: -1.02 },
];

function createRoundedSlabShape(width: number, depth: number, radius: number) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function createEtchedGridGeometry(width: number, depth: number, divisions: number) {
  const points: number[] = [];
  const hw = width / 2;
  const hd = depth / 2;

  for (let i = 0; i <= divisions; i++) {
    const t = i / divisions;
    const x = -hw + t * width;
    const z = -hd + t * depth;
    points.push(x, 0, -hd, x, 0, hd);
    points.push(-hw, 0, z, hw, 0, z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return geo;
}

export default function HeroCanvas3D({ activeLayer = null }: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeLayerRef = useRef<number | null>(activeLayer);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeLayerRef.current = activeLayer;
    renderOnceRef.current?.();
  }, [activeLayer]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect WebGL support cleanly
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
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

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 0.25, prefersReducedMotion ? 6.2 : 8.4);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Master Group & Isometric Architectural Rig
    const stackMasterGroup = new THREE.Group();
    scene.add(stackMasterGroup);

    const stackRig = new THREE.Group();
    stackMasterGroup.add(stackRig);

    const updateResponsivePlacement = () => {
      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop) {
        const aspect = width / Math.max(height, 1);
        const scale = window.innerWidth < 1240 ? 0.72 : 0.78;
        stackMasterGroup.position.set(
          THREE.MathUtils.clamp(aspect * 0.92, 1.22, 1.72),
          0.6,
          0
        );
        stackMasterGroup.scale.setScalar(scale);
      } else {
        stackMasterGroup.position.set(0, 0.02, 0);
        stackMasterGroup.scale.setScalar(0.92);
      }
    };
    updateResponsivePlacement();

    // Shared Slab Geometry (created once before render loop)
    const slabWidth = 2.45;
    const slabDepth = 2.45;
    const slabShape = createRoundedSlabShape(slabWidth, slabDepth, 0.22);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 12,
    });
    slabGeo.rotateX(-Math.PI / 2);
    slabGeo.center();

    const slabEdgesGeo = new THREE.EdgesGeometry(slabGeo, 24);
    const etchedGridGeo = createEtchedGridGeometry(slabWidth * 0.82, slabDepth * 0.82, 6);
    const moduleBoxGeo = new THREE.BoxGeometry(0.32, 0.06, 0.32);
    const wideModuleGeo = new THREE.BoxGeometry(0.86, 0.045, 0.42);
    const nodeSphereGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const coreDiamondGeo = new THREE.OctahedronGeometry(0.24, 0);

    // Track disposable resources
    const disposableGeometries: THREE.BufferGeometry[] = [
      slabGeo,
      slabEdgesGeo,
      etchedGridGeo,
      moduleBoxGeo,
      wideModuleGeo,
      nodeSphereGeo,
      coreDiamondGeo,
    ];
    const disposableMaterials: THREE.Material[] = [];

    interface SlabEntry {
      group: THREE.Group;
      slabMat: THREE.MeshPhysicalMaterial;
      edgeMat: THREE.LineBasicMaterial;
      gridMat: THREE.LineBasicMaterial;
      accentMats: THREE.MeshStandardMaterial[];
      baseY: number;
      currentY: number;
      currentZ: number;
      currentHighlight: number;
    }

    const slabs: SlabEntry[] = LAYER_THEMES.map((theme, idx) => {
      const group = new THREE.Group();

      const slabMat = new THREE.MeshPhysicalMaterial({
        color: theme.tintHex,
        emissive: theme.accentHex,
        emissiveIntensity: 0.08,
        roughness: 0.16,
        metalness: 0.25,
        transmission: 0.38,
        thickness: 0.4,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
      });
      disposableMaterials.push(slabMat);

      const slabMesh = new THREE.Mesh(slabGeo, slabMat);
      group.add(slabMesh);

      const edgeMat = new THREE.LineBasicMaterial({
        color: theme.accentHex,
        transparent: true,
        opacity: 0.72,
      });
      disposableMaterials.push(edgeMat);

      const edges = new THREE.LineSegments(slabEdgesGeo, edgeMat);
      group.add(edges);

      const gridMat = new THREE.LineBasicMaterial({
        color: theme.accentHex,
        transparent: true,
        opacity: 0.22,
      });
      disposableMaterials.push(gridMat);

      const etchedGrid = new THREE.LineSegments(etchedGridGeo, gridMat);
      etchedGrid.position.y = 0.068;
      group.add(etchedGrid);

      const accentMats: THREE.MeshStandardMaterial[] = [];

      // Layer-specific surface architectural geometry (shared base geometries)
      if (idx === 0) {
        // Experience UI layer: crisp floating UI cards/panels
        const uiMat = new THREE.MeshStandardMaterial({
          color: 0x0f2536,
          emissive: theme.accentHex,
          emissiveIntensity: 0.5,
          roughness: 0.2,
          metalness: 0.5,
          transparent: true,
          opacity: 0.9,
        });
        disposableMaterials.push(uiMat);
        accentMats.push(uiMat);

        const headerBar = new THREE.Mesh(wideModuleGeo, uiMat);
        headerBar.position.set(-0.34, 0.11, -0.45);
        group.add(headerBar);

        const tilePositions: [number, number][] = [
          [-0.52, 0.32],
          [0.02, 0.32],
          [0.56, 0.32],
          [0.56, -0.32],
        ];
        for (const [tx, tz] of tilePositions) {
          const tile = new THREE.Mesh(moduleBoxGeo, uiMat);
          tile.position.set(tx, 0.1, tz);
          group.add(tile);
        }
      } else if (idx === 1) {
        // API & Multi-Tenant Core: symmetrical microservice mesh blocks
        const apiMat = new THREE.MeshStandardMaterial({
          color: 0x161c46,
          emissive: theme.accentHex,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.6,
          transparent: true,
          opacity: 0.9,
        });
        disposableMaterials.push(apiMat);
        accentMats.push(apiMat);

        const offsets: [number, number][] = [
          [-0.6, -0.6],
          [0.6, -0.6],
          [-0.6, 0.6],
          [0.6, 0.6],
          [0, 0],
        ];
        for (const [ox, oz] of offsets) {
          const block = new THREE.Mesh(moduleBoxGeo, apiMat);
          block.position.set(ox, 0.1, oz);
          group.add(block);
        }
      } else if (idx === 2) {
        // AI Agents & Automation: central neural core diamond + satellite nodes
        const aiMat = new THREE.MeshStandardMaterial({
          color: 0x2e124d,
          emissive: theme.accentHex,
          emissiveIntensity: 0.75,
          roughness: 0.15,
          metalness: 0.7,
          transparent: true,
          opacity: 0.92,
        });
        disposableMaterials.push(aiMat);
        accentMats.push(aiMat);

        const core = new THREE.Mesh(coreDiamondGeo, aiMat);
        core.scale.set(1, 0.55, 1);
        core.position.set(0, 0.14, 0);
        group.add(core);

        for (let n = 0; n < 6; n++) {
          const angle = (n / 6) * Math.PI * 2;
          const node = new THREE.Mesh(nodeSphereGeo, aiMat);
          node.position.set(Math.cos(angle) * 0.72, 0.1, Math.sin(angle) * 0.72);
          group.add(node);
        }
      } else {
        // Edge Cloud & CI/CD: clustered infra edge nodes
        const cloudMat = new THREE.MeshStandardMaterial({
          color: 0x0b2244,
          emissive: theme.accentHex,
          emissiveIntensity: 0.48,
          roughness: 0.25,
          metalness: 0.65,
          transparent: true,
          opacity: 0.9,
        });
        disposableMaterials.push(cloudMat);
        accentMats.push(cloudMat);

        const anchors: [number, number][] = [
          [-0.7, 0],
          [0.7, 0],
          [0, -0.7],
          [0, 0.7],
        ];
        for (const [ax, az] of anchors) {
          const pillar = new THREE.Mesh(moduleBoxGeo, cloudMat);
          pillar.scale.set(0.75, 1.5, 0.75);
          pillar.position.set(ax, 0.11, az);
          group.add(pillar);
        }
      }

      stackRig.add(group);
      return {
        group,
        slabMat,
        edgeMat,
        gridMat,
        accentMats,
        baseY: theme.baseY,
        currentY: prefersReducedMotion ? theme.baseY : theme.baseY * 0.08,
        currentZ: 0,
        currentHighlight: 0,
      };
    });

    // Vertical Corner Alignment Pillars connecting all 4 layers
    const cornerPos = 1.04;
    const pillarPoints: number[] = [
      -cornerPos, -1.3, -cornerPos, -cornerPos, 1.3, -cornerPos,
      cornerPos, -1.3, -cornerPos, cornerPos, 1.3, -cornerPos,
      -cornerPos, -1.3, cornerPos, -cornerPos, 1.3, cornerPos,
      cornerPos, -1.3, cornerPos, cornerPos, 1.3, cornerPos,
    ];
    const pillarsGeo = new THREE.BufferGeometry();
    pillarsGeo.setAttribute("position", new THREE.Float32BufferAttribute(pillarPoints, 3));
    disposableGeometries.push(pillarsGeo);

    const pillarsMat = new THREE.LineBasicMaterial({
      color: 0x8be9ff,
      transparent: true,
      opacity: 0.14,
    });
    disposableMaterials.push(pillarsMat);
    const cornerPillars = new THREE.LineSegments(pillarsGeo, pillarsMat);
    stackRig.add(cornerPillars);

    // Subtle Studio Architectural Reference Grid beneath the stack
    const studioGridGeo = createEtchedGridGeometry(8.5, 8.5, 16);
    disposableGeometries.push(studioGridGeo);
    const studioGridMat = new THREE.LineBasicMaterial({
      color: 0x29d8ff,
      transparent: true,
      opacity: 0.075,
    });
    disposableMaterials.push(studioGridMat);
    const studioGrid = new THREE.LineSegments(studioGridGeo, studioGridMat);
    studioGrid.position.y = -1.78;
    stackRig.add(studioGrid);

    // Vertical Data Telemetry Stream (Points + BufferGeometry)
    const streamCount = 64;
    const streamPositions = new Float32Array(streamCount * 3);
    const streamColors = new Float32Array(streamCount * 3);
    const streamSpeeds = new Float32Array(streamCount);

    for (let i = 0; i < streamCount; i++) {
      const lane = i % 5;
      const laneOffset =
        lane === 0
          ? [0, 0]
          : lane === 1
          ? [-0.55, -0.55]
          : lane === 2
          ? [0.55, -0.55]
          : lane === 3
          ? [-0.55, 0.55]
          : [0.55, 0.55];

      streamPositions[i * 3] = laneOffset[0] + (Math.random() - 0.5) * 0.12;
      streamPositions[i * 3 + 1] = (Math.random() - 0.5) * 2.5;
      streamPositions[i * 3 + 2] = laneOffset[1] + (Math.random() - 0.5) * 0.12;
      streamSpeeds[i] = 0.45 + Math.random() * 0.65;

      const isCyan = i % 2 === 0;
      streamColors[i * 3] = isCyan ? 0.16 : 0.69;
      streamColors[i * 3 + 1] = isCyan ? 0.85 : 0.32;
      streamColors[i * 3 + 2] = 1.0;
    }

    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute("position", new THREE.BufferAttribute(streamPositions, 3));
    streamGeo.setAttribute("color", new THREE.BufferAttribute(streamColors, 3));
    disposableGeometries.push(streamGeo);

    const streamMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMaterials.push(streamMat);

    const dataStream = new THREE.Points(streamGeo, streamMat);
    stackRig.add(dataStream);

    // Ambient Spatial Dust Particles (sparse, subtle depth)
    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 11;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    disposableGeometries.push(dustGeo);

    const dustMat = new THREE.PointsMaterial({
      size: 0.03,
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMaterials.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Studio Lighting (Sharp Obsidian Reflections + Cyan/Violet Rim Glow)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x29d8ff, 12, 16);
    cyanRimLight.position.set(3.2, 2.5, 3.2);
    scene.add(cyanRimLight);

    const violetFillLight = new THREE.PointLight(0xaf52de, 10, 16);
    violetFillLight.position.set(-3.5, -2.0, 2.5);
    scene.add(violetFillLight);

    const ambientLight = new THREE.AmbientLight(0x10182e, 1.3);
    scene.add(ambientLight);

    // Pointer Interaction Lerp
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isInViewport || !isPageVisible || prefersReducedMotion) return;
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetPointerX = nx * 0.45;
      targetPointerY = ny * 0.35;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Scroll & Resize Synchronization (zero layout reads during scroll)
    const refreshBounds = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      heroSectionHeight = Math.max(
        document.getElementById("home")?.offsetHeight ?? window.innerHeight,
        400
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
        scrollY / Math.max(heroSectionHeight * 0.9, 1),
        0,
        1
      );
      if (prefersReducedMotion) {
        renderFrame(0);
      }
    });

    // Animation State
    const clock = new THREE.Clock();
    let elapsedTime = 0;
    let introElapsed = prefersReducedMotion ? 1.45 : 0;
    const INTRO_DURATION = 1.45;

    const renderFrame = (delta: number) => {
      elapsedTime += delta;
      if (!prefersReducedMotion && introElapsed < INTRO_DURATION) {
        introElapsed = Math.min(INTRO_DURATION, introElapsed + delta);
      }

      const rawIntroT = prefersReducedMotion
        ? 1
        : THREE.MathUtils.clamp(introElapsed / INTRO_DURATION, 0, 1);
      // Cubic ease-out for arrival lock-in
      const introEase = 1 - Math.pow(1 - rawIntroT, 3);

      // Lerp pointer follow smoothly
      currentPointerX += (targetPointerX - currentPointerX) * 0.055;
      currentPointerY += (targetPointerY - currentPointerY) * 0.055;

      // Scroll-scrubbed camera & rig choreography
      const scrollEase = prefersReducedMotion ? 0 : scrollProgress;
      const targetCamZ = THREE.MathUtils.lerp(8.4, 6.2, introEase) + scrollEase * 1.35;
      const targetCamY = THREE.MathUtils.lerp(0.65, 0.25, introEase) - scrollEase * 0.35;
      camera.position.z = targetCamZ;
      camera.position.y = targetCamY;

      // Isometric tilt + continuous scroll pitch + subtle float rotation
      const idleSway = prefersReducedMotion ? 0 : Math.sin(elapsedTime * 0.55) * 0.05;
      stackRig.rotation.x =
        THREE.MathUtils.lerp(0.18, 0.44, introEase) +
        scrollEase * 0.34 +
        currentPointerY * 0.25;
      stackRig.rotation.y =
        THREE.MathUtils.lerp(-0.12, -0.52, introEase) +
        idleSway +
        scrollEase * 0.28 +
        currentPointerX * 0.35;
      stackRig.rotation.z = THREE.MathUtils.lerp(0.06, 0.08, introEase);
      stackRig.position.y =
        (prefersReducedMotion ? 0 : Math.sin(elapsedTime * 0.85) * 0.045) -
        scrollEase * 0.55;

      const selectedIdx = activeLayerRef.current;
      const globalFade = 1 - scrollEase * 0.72;
      const explodeSpread = THREE.MathUtils.lerp(0.12, 1.0, introEase) + scrollEase * 0.52;

      slabs.forEach((slab, idx) => {
        const isSelected = selectedIdx === idx;
        const hasSelection = selectedIdx !== null;

        const targetHighlight = isSelected ? 1 : 0;
        slab.currentHighlight +=
          (targetHighlight - slab.currentHighlight) * (prefersReducedMotion ? 1 : 0.14);

        const pushOffset = hasSelection
          ? isSelected
            ? 0.08
            : idx < selectedIdx
            ? 0.05
            : -0.05
          : 0;

        const targetY = slab.baseY * explodeSpread + pushOffset;
        const targetZ = slab.currentHighlight * 0.34;

        slab.currentY += (targetY - slab.currentY) * (prefersReducedMotion ? 1 : 0.14);
        slab.currentZ += (targetZ - slab.currentZ) * (prefersReducedMotion ? 1 : 0.14);

        slab.group.position.set(0, slab.currentY, slab.currentZ);

        const dimFactor = hasSelection && !isSelected ? 0.52 : 1.0;
        slab.slabMat.opacity = (0.88 * introEase * dimFactor) * globalFade;
        slab.slabMat.emissiveIntensity = 0.08 + slab.currentHighlight * 0.22;
        slab.edgeMat.opacity =
          (0.68 + slab.currentHighlight * 0.32) * introEase * dimFactor * globalFade;
        slab.gridMat.opacity =
          (0.22 + slab.currentHighlight * 0.34) * introEase * dimFactor * globalFade;

        for (const mat of slab.accentMats) {
          mat.emissiveIntensity = 0.45 + slab.currentHighlight * 0.65;
          mat.opacity = 0.9 * introEase * dimFactor * globalFade;
        }
      });

      // Animate corner pillars & studio grid opacity
      pillarsMat.opacity = 0.16 * introEase * globalFade;
      studioGridMat.opacity = 0.08 * introEase * globalFade;
      streamMat.opacity = 0.78 * introEase * globalFade;
      dustMat.opacity = 0.3 * introEase * globalFade;

      // Animate vertical data packets along the architecture spine
      if (!prefersReducedMotion) {
        const posAttr = streamGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < streamCount; i++) {
          let y = posAttr.getY(i) + delta * streamSpeeds[i];
          if (y > 1.35) y = -1.35;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
        dustPoints.rotation.y = elapsedTime * 0.02;
      }

      renderer.render(scene, camera);
    };

    renderOnceRef.current = () => {
      renderFrame(0);
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const animate = () => {
      if (!isInViewport || !isPageVisible || prefersReducedMotion) {
        animationFrameId = null;
        return;
      }
      animationFrameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.08);
      renderFrame(delta);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        renderFrame(0);
        return;
      }
      if (isInViewport && isPageVisible && animationFrameId === null) {
        clock.getDelta();
        animate();
      }
    };

    // Pause WebGL cleanly when hero leaves the viewport completely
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
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    // Render initial frame & begin loop
    renderFrame(0);
    startLoop();

    return () => {
      renderOnceRef.current = null;
      stopLoop();
      observer?.disconnect();
      unsubResize();
      unsubScroll();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("mousemove", handleMouseMove);

      if (container && renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }

      for (const geo of disposableGeometries) geo.dispose();
      for (const mat of disposableMaterials) mat.dispose();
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
