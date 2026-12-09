import * as THREE from "three";
import { ServiceHologramId, HOLOGRAM_SERVICE_MAP } from "./types";
import { createGlassPanelTexture, HologramPanelVariant } from "./textures";
import { createProjectionBeamMaterial } from "./shaders";

export const HOLOGRAM_PARTICLE_COUNT = 2400;

export interface HologramResourcePool {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

export interface HologramPart {
  group: THREE.Group;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  scatterPos: THREE.Vector3;
  scatterRot: THREE.Euler;
}

export interface HologramAssembly {
  id: ServiceHologramId;
  group: THREE.Group;
  parts: HologramPart[];
  wireMats: THREE.LineBasicMaterial[];
  solidMats: THREE.Material[];
  particleSamples: Float32Array;
}

export interface GlassPedestalRig {
  group: THREE.Group;
  outerGlassMat: THREE.MeshPhysicalMaterial;
  corePlateMat: THREE.MeshStandardMaterial;
  rimLineMat: THREE.LineBasicMaterial;
  beamMat: THREE.ShaderMaterial;
  beamMesh: THREE.Mesh;
}

function createRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const rad = Math.min(r, hw, hd);
  shape.moveTo(-hw + rad, -hd);
  shape.lineTo(hw - rad, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + rad);
  shape.lineTo(hw, hd - rad);
  shape.quadraticCurveTo(hw, hd, hw - rad, hd);
  shape.lineTo(-hw + rad, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - rad);
  shape.lineTo(-hw, -hd + rad);
  shape.quadraticCurveTo(-hw, -hd, -hw + rad, -hd);
  return shape;
}

export function buildGlassPedestal(
  pool: HologramResourcePool
): GlassPedestalRig {
  const group = new THREE.Group();

  // Outer beveled glass base
  const outerShape = createRoundedRectShape(2.75, 2.75, 0.24);
  const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 3,
    curveSegments: 14,
  });
  outerGeo.rotateX(-Math.PI / 2);
  outerGeo.center();
  pool.geometries.push(outerGeo);

  const outerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b2238,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.18,
    transmission: 0.52,
    thickness: 0.55,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  pool.materials.push(outerGlassMat);

  const outerMesh = new THREE.Mesh(outerGeo, outerGlassMat);
  outerMesh.position.y = -0.06;
  group.add(outerMesh);

  const outerEdgesGeo = new THREE.EdgesGeometry(outerGeo, 20);
  pool.geometries.push(outerEdgesGeo);

  const rimLineMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.82,
  });
  pool.materials.push(rimLineMat);

  const outerEdges = new THREE.LineSegments(outerEdgesGeo, rimLineMat);
  outerEdges.position.y = -0.06;
  group.add(outerEdges);

  // Inner raised luminous emitter tier
  const innerShape = createRoundedRectShape(1.96, 1.96, 0.16);
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 12,
  });
  innerGeo.rotateX(-Math.PI / 2);
  innerGeo.center();
  pool.geometries.push(innerGeo);

  const corePlateMat = new THREE.MeshStandardMaterial({
    color: 0x0e3756,
    emissive: 0x29d8ff,
    emissiveIntensity: 0.72,
    roughness: 0.18,
    metalness: 0.45,
    transparent: true,
    opacity: 0.92,
  });
  pool.materials.push(corePlateMat);

  const innerMesh = new THREE.Mesh(innerGeo, corePlateMat);
  innerMesh.position.y = 0.06;
  group.add(innerMesh);

  const innerEdgesGeo = new THREE.EdgesGeometry(innerGeo, 20);
  pool.geometries.push(innerEdgesGeo);
  const innerEdges = new THREE.LineSegments(innerEdgesGeo, rimLineMat);
  innerEdges.position.y = 0.06;
  group.add(innerEdges);

  // Volumetric projection light cone rising from inner tier
  const beamGeo = new THREE.CylinderGeometry(1.58, 0.96, 2.35, 36, 1, true);
  pool.geometries.push(beamGeo);
  const beamMat = createProjectionBeamMaterial();
  pool.materials.push(beamMat);

  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.y = 1.24;
  group.add(beamMesh);

  return {
    group,
    outerGlassMat,
    corePlateMat,
    rimLineMat,
    beamMat,
    beamMesh,
  };
}

interface PanelBlueprint {
  variant: HologramPanelVariant;
  size: [number, number, number];
  pos: [number, number, number];
  rot: [number, number, number];
  scatter: [number, number, number];
  scatterRot: [number, number, number];
}

function createPanelPart(
  blueprint: PanelBlueprint,
  accentHex: number,
  wireClipPlane: THREE.Plane,
  solidClipPlane: THREE.Plane,
  pool: HologramResourcePool,
  wireMats: THREE.LineBasicMaterial[],
  solidMats: THREE.Material[],
  samplePoints: number[]
): HologramPart {
  const partGroup = new THREE.Group();
  partGroup.position.set(...blueprint.pos);
  partGroup.rotation.set(...blueprint.rot);

  const [pw, ph, pd] = blueprint.size;

  // Glass backing block
  const boxGeo = new THREE.BoxGeometry(pw, ph, pd);
  pool.geometries.push(boxGeo);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a2540,
    emissive: accentHex,
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.54,
    clearcoat: 1,
    depthWrite: false,
    clippingPlanes: [solidClipPlane],
    clipShadows: false,
  });
  pool.materials.push(glassMat);
  solidMats.push(glassMat);

  const glassMesh = new THREE.Mesh(boxGeo, glassMat);
  glassMesh.renderOrder = 1;
  partGroup.add(glassMesh);

  // Crisp glowing wireframe edges (printed FIRST in laser pass)
  const edgesGeo = new THREE.EdgesGeometry(boxGeo, 15);
  pool.geometries.push(edgesGeo);

  const edgeMat = new THREE.LineBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.92,
    clippingPlanes: [wireClipPlane],
  });
  pool.materials.push(edgeMat);
  wireMats.push(edgeMat);

  const edgeLines = new THREE.LineSegments(edgesGeo, edgeMat);
  partGroup.add(edgeLines);

  // Inner structural wireframe cross-grid (subtle hologram scaffold)
  const latticePoints = [
    -pw * 0.45, 0, 0, pw * 0.45, 0, 0,
    0, -ph * 0.45, 0, 0, ph * 0.45, 0,
    -pw * 0.45, -ph * 0.45, 0, pw * 0.45, ph * 0.45, 0,
  ];
  const latticeGeo = new THREE.BufferGeometry();
  latticeGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(latticePoints, 3)
  );
  pool.geometries.push(latticeGeo);

  const latticeMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.35,
    clippingPlanes: [wireClipPlane],
  });
  pool.materials.push(latticeMat);
  wireMats.push(latticeMat);
  partGroup.add(new THREE.LineSegments(latticeGeo, latticeMat));

  // Front UI Glassmorphism CanvasTexture Face
  const uiPlaneGeo = new THREE.PlaneGeometry(pw * 0.97, ph * 0.97);
  pool.geometries.push(uiPlaneGeo);
  const uiTex = createGlassPanelTexture(blueprint.variant);
  pool.textures.push(uiTex);

  const uiMat = new THREE.MeshBasicMaterial({
    map: uiTex,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
    depthWrite: false,
    clippingPlanes: [solidClipPlane],
  });
  pool.materials.push(uiMat);
  solidMats.push(uiMat);

  const uiFace = new THREE.Mesh(uiPlaneGeo, uiMat);
  uiFace.position.z = pd / 2 + 0.005;
  uiFace.renderOrder = 2;
  partGroup.add(uiFace);

  // Collect transformed world-like sample points for morph shader
  partGroup.updateMatrix();
  const v = new THREE.Vector3();
  const sampleCount = 360;
  for (let i = 0; i < sampleCount; i++) {
    const onEdge = i % 3 !== 0;
    let lx: number;
    let ly: number;
    let lz: number;

    if (onEdge) {
      const side = i % 4;
      const t = ((i * 73) % 100) / 100 - 0.5;
      if (side === 0) {
        lx = t * pw;
        ly = ph * 0.5;
      } else if (side === 1) {
        lx = t * pw;
        ly = -ph * 0.5;
      } else if (side === 2) {
        lx = -pw * 0.5;
        ly = t * ph;
      } else {
        lx = pw * 0.5;
        ly = t * ph;
      }
      lz = ((i % 2) - 0.5) * pd;
    } else {
      lx = (((i * 37) % 100) / 100 - 0.5) * pw;
      ly = (((i * 61) % 100) / 100 - 0.5) * ph;
      lz = (((i * 19) % 100) / 100 - 0.5) * pd;
    }

    v.set(lx, ly, lz).applyMatrix4(partGroup.matrix);
    samplePoints.push(v.x, v.y, v.z);
  }

  return {
    group: partGroup,
    basePos: new THREE.Vector3(...blueprint.pos),
    baseRot: new THREE.Euler(...blueprint.rot),
    scatterPos: new THREE.Vector3(...blueprint.scatter),
    scatterRot: new THREE.Euler(...blueprint.scatterRot),
  };
}

function addWireframeCube(
  parent: THREE.Group,
  size: number,
  pos: [number, number, number],
  rot: [number, number, number],
  accentHex: number,
  wireClipPlane: THREE.Plane,
  pool: HologramResourcePool,
  wireMats: THREE.LineBasicMaterial[],
  solidMats: THREE.Material[],
  solidClipPlane: THREE.Plane,
  samplePoints: number[],
  scatter: [number, number, number]
): HologramPart {
  const partGroup = new THREE.Group();
  partGroup.position.set(...pos);
  partGroup.rotation.set(...rot);

  const boxGeo = new THREE.BoxGeometry(size, size, size, 2, 2, 2);
  pool.geometries.push(boxGeo);
  const wireGeo = new THREE.WireframeGeometry(boxGeo);
  pool.geometries.push(wireGeo);

  const wireMat = new THREE.LineBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.72,
    clippingPlanes: [wireClipPlane],
  });
  pool.materials.push(wireMat);
  wireMats.push(wireMat);
  partGroup.add(new THREE.LineSegments(wireGeo, wireMat));

  // Glowing corner node dots
  const coreGeo = new THREE.OctahedronGeometry(size * 0.22, 0);
  pool.geometries.push(coreGeo);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0f2942,
    emissive: accentHex,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.75,
    clippingPlanes: [solidClipPlane],
  });
  pool.materials.push(coreMat);
  solidMats.push(coreMat);
  partGroup.add(new THREE.Mesh(coreGeo, coreMat));

  parent.add(partGroup);
  partGroup.updateMatrix();

  const v = new THREE.Vector3();
  const posAttr = wireGeo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < 360; i++) {
    const idx = (i * 7) % posAttr.count;
    v.fromBufferAttribute(posAttr, idx).applyMatrix4(partGroup.matrix);
    samplePoints.push(v.x, v.y, v.z);
  }

  return {
    group: partGroup,
    basePos: new THREE.Vector3(...pos),
    baseRot: new THREE.Euler(...rot),
    scatterPos: new THREE.Vector3(...scatter),
    scatterRot: new THREE.Euler(0.35, 0.5, -0.2),
  };
}

function normalizeSamples(raw: number[], targetCount: number): Float32Array {
  const out = new Float32Array(targetCount * 3);
  const rawCount = Math.floor(raw.length / 3);
  if (rawCount === 0) return out;

  for (let i = 0; i < targetCount; i++) {
    const srcIdx = (i % rawCount) * 3;
    const jitter = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    out[i * 3] = raw[srcIdx] + jitter * 0.02;
    out[i * 3 + 1] = raw[srcIdx + 1] + ((i % 7) - 3) * 0.005;
    out[i * 3 + 2] = raw[srcIdx + 2] - jitter * 0.02;
  }
  return out;
}

const SERVICE_PANEL_BLUEPRINTS: Record<ServiceHologramId, PanelBlueprint[]> = {
  saas: [
    {
      variant: "saas-dashboard",
      size: [1.62, 1.08, 0.04],
      pos: [-0.04, 1.12, -0.02],
      rot: [0, -0.14, 0],
      scatter: [-0.95, 0.9, -0.35],
      scatterRot: [-0.14, -0.32, -0.06],
    },
    {
      variant: "saas-mobile",
      size: [0.56, 0.96, 0.045],
      pos: [0.76, 0.96, 0.44],
      rot: [0, -0.45, 0],
      scatter: [1.25, 0.72, 0.55],
      scatterRot: [0.12, -0.58, 0.08],
    },
    {
      variant: "saas-kpi",
      size: [0.68, 0.46, 0.035],
      pos: [-0.46, 0.66, 0.58],
      rot: [-0.08, 0.22, 0],
      scatter: [-1.15, 0.35, 0.85],
      scatterRot: [0.18, 0.38, -0.05],
    },
  ],
  ai: [
    {
      variant: "ai-pipeline",
      size: [1.56, 1.04, 0.04],
      pos: [0.02, 1.14, -0.1],
      rot: [0, 0.08, 0],
      scatter: [0.05, 1.05, -0.45],
      scatterRot: [-0.15, 0.22, 0],
    },
    {
      variant: "ai-vector",
      size: [0.78, 0.56, 0.035],
      pos: [-0.66, 0.86, 0.42],
      rot: [0, 0.42, 0],
      scatter: [-1.25, 0.62, 0.62],
      scatterRot: [0.12, 0.6, -0.08],
    },
    {
      variant: "ai-logs",
      size: [0.76, 0.54, 0.035],
      pos: [0.68, 0.78, 0.4],
      rot: [0, -0.4, 0],
      scatter: [1.22, 0.48, 0.65],
      scatterRot: [-0.1, -0.55, 0.06],
    },
  ],
  mobile: [
    {
      variant: "mobile-hero",
      size: [0.78, 1.32, 0.055],
      pos: [0.0, 1.08, 0.14],
      rot: [-0.04, -0.18, 0],
      scatter: [0, 0.95, 0.25],
      scatterRot: [-0.1, -0.25, 0.04],
    },
    {
      variant: "mobile-toast",
      size: [0.88, 0.34, 0.03],
      pos: [0.58, 1.36, 0.48],
      rot: [0, -0.32, 0],
      scatter: [1.18, 1.08, 0.65],
      scatterRot: [0.14, -0.42, -0.06],
    },
    {
      variant: "mobile-sheet",
      size: [0.92, 0.58, 0.035],
      pos: [-0.58, 0.72, 0.42],
      rot: [-0.06, 0.34, 0],
      scatter: [-1.18, 0.42, 0.72],
      scatterRot: [0.16, 0.48, 0.05],
    },
  ],
  web: [
    {
      variant: "web-browser",
      size: [1.58, 1.06, 0.04],
      pos: [-0.08, 1.12, 0.04],
      rot: [0, -0.12, 0],
      scatter: [-0.88, 0.96, 0.12],
      scatterRot: [-0.12, -0.28, -0.04],
    },
    {
      variant: "web-code",
      size: [0.92, 0.66, 0.035],
      pos: [-0.54, 0.82, -0.44],
      rot: [0, 0.3, 0],
      scatter: [-1.22, 0.52, -0.62],
      scatterRot: [0.1, 0.46, 0.06],
    },
    {
      variant: "web-vitals",
      size: [0.74, 0.52, 0.035],
      pos: [0.68, 0.88, 0.44],
      rot: [0, -0.42, 0],
      scatter: [1.24, 0.64, 0.68],
      scatterRot: [-0.14, -0.58, 0.05],
    },
  ],
};

export function buildHologramAssemblies(
  wireClipPlane: THREE.Plane,
  solidClipPlane: THREE.Plane,
  pool: HologramResourcePool
): Record<ServiceHologramId, HologramAssembly> {
  const result = {} as Record<ServiceHologramId, HologramAssembly>;
  const serviceIds: ServiceHologramId[] = ["saas", "ai", "mobile", "web"];

  for (const id of serviceIds) {
    const spec = HOLOGRAM_SERVICE_MAP[id];
    const group = new THREE.Group();
    group.visible = id === "saas";

    const parts: HologramPart[] = [];
    const wireMats: THREE.LineBasicMaterial[] = [];
    const solidMats: THREE.Material[] = [];
    const samplePoints: number[] = [];

    for (const bp of SERVICE_PANEL_BLUEPRINTS[id]) {
      const part = createPanelPart(
        bp,
        spec.accentHex,
        wireClipPlane,
        solidClipPlane,
        pool,
        wireMats,
        solidMats,
        samplePoints
      );
      group.add(part.group);
      parts.push(part);
    }

    // Structural holographic wireframe lattice cube/core per service
    const latticePos: [number, number, number] =
      id === "ai"
        ? [0, 1.15, 0.25]
        : id === "mobile"
        ? [-0.58, 1.24, -0.25]
        : [-0.72, 1.26, -0.42];

    const latticeSize = id === "ai" ? 0.66 : 0.72;
    const cubePart = addWireframeCube(
      group,
      latticeSize,
      latticePos,
      [0.25, 0.52, 0.12],
      spec.secondaryHex,
      wireClipPlane,
      pool,
      wireMats,
      solidMats,
      solidClipPlane,
      samplePoints,
      [-0.95, 1.28, -0.78]
    );
    parts.push(cubePart);

    // Connecting glowing data link struts between panels
    const linkCoords = [
      parts[0].basePos.x, parts[0].basePos.y, parts[0].basePos.z,
      parts[1].basePos.x, parts[1].basePos.y, parts[1].basePos.z,
      parts[0].basePos.x, parts[0].basePos.y, parts[0].basePos.z,
      parts[2].basePos.x, parts[2].basePos.y, parts[2].basePos.z,
      parts[0].basePos.x, parts[0].basePos.y, parts[0].basePos.z,
      cubePart.basePos.x, cubePart.basePos.y, cubePart.basePos.z,
    ];
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linkCoords, 3)
    );
    pool.geometries.push(linkGeo);

    const linkMat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.58,
      clippingPlanes: [wireClipPlane],
    });
    pool.materials.push(linkMat);
    wireMats.push(linkMat);

    const linkLines = new THREE.LineSegments(linkGeo, linkMat);
    group.add(linkLines);

    result[id] = {
      id,
      group,
      parts,
      wireMats,
      solidMats,
      particleSamples: normalizeSamples(samplePoints, HOLOGRAM_PARTICLE_COUNT),
    };
  }

  return result;
}
