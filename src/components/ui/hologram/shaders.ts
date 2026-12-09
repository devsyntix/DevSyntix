import * as THREE from "three";

/**
 * Custom GLSL vertex-morphing shader for the hologram assembly & orbital particle swirl.
 * Interpolates between source geometry samples (position) and target geometry samples (aTargetPos)
 * while adding a helical cyan vortex burst during transition peaks.
 */
export function createParticleMorphMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 1 },
      uSwirl: { value: 0 },
      uScrollBreak: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.9 },
      uColorPrimary: { value: new THREE.Color(0x29d8ff) },
      uColorSecondary: { value: new THREE.Color(0x7dd3fc) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aTargetPos;
      attribute vec3 aSeed;

      uniform float uTime;
      uniform float uMorph;
      uniform float uSwirl;
      uniform float uScrollBreak;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vMix;
      varying float vSwirlHeat;

      void main() {
        float t = clamp(uMorph, 0.0, 1.0);
        // Smooth cubic ease
        float ease = t * t * (3.0 - 2.0 * t);

        vec3 basePos = mix(position, aTargetPos, ease);

        // Swirling vortex turbulence around Y axis peaking at mid-transition
        float angle = uSwirl * (2.8 + aSeed.x * 3.2) + aSeed.y * 6.2831;
        float radiusBoost = uSwirl * (0.55 + aSeed.z * 0.95);
        float c = cos(angle);
        float s = sin(angle);

        vec3 rotated = vec3(
          basePos.x * c - basePos.z * s,
          basePos.y + sin(uTime * 2.4 + aSeed.y * 12.0) * (0.04 + uSwirl * 0.24),
          basePos.x * s + basePos.z * c
        );

        vec2 radialDir = normalize(rotated.xz + vec2(0.0001));
        rotated.xz += radialDir * radiusBoost;

        // Subtle ambient floating drift when settled
        float settleFloat = (1.0 - uSwirl) * 0.025;
        rotated.y += sin(uTime * 1.4 + aSeed.x * 10.0) * settleFloat;
        rotated.x += cos(uTime * 1.1 + aSeed.z * 10.0) * settleFloat * 0.6;

        // Scroll transition dispersion
        vec3 scatterDir = normalize(vec3(aSeed.x - 0.5, 0.45 + aSeed.y * 0.6, aSeed.z - 0.5));
        rotated += scatterDir * (uScrollBreak * 2.2);

        vec4 mvPosition = modelViewMatrix * vec4(rotated, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float pointScale = (16.0 + uSwirl * 14.0 + aSeed.z * 12.0) * uPixelRatio;
        gl_PointSize = clamp(pointScale / max(-mvPosition.z, 0.8), 1.5, 11.0);

        vMix = fract(aSeed.x * 3.17 + aSeed.y);
        vSwirlHeat = uSwirl;
        vAlpha = (0.35 + uSwirl * 0.65) * (1.0 - uScrollBreak * 0.65);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;

      varying float vAlpha;
      varying float vMix;
      varying float vSwirlHeat;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;

        float core = smoothstep(0.5, 0.05, dist);
        float hotCenter = smoothstep(0.22, 0.0, dist);

        vec3 col = mix(uColorPrimary, uColorSecondary, vMix);
        col = mix(col, vec3(0.88, 0.99, 1.0), hotCenter * (0.45 + vSwirlHeat * 0.45));

        gl_FragColor = vec4(col, core * vAlpha * uOpacity);
      }
    `,
  });
}

/**
 * Isometric studio floor with pointer-reactive volumetric cyan floor reflections
 * and radial distance attenuation.
 */
export function createIsometricFloorMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: new THREE.Color(0x29d8ff) },
      uOpacity: { value: 1.0 },
      uFlatten: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vWorldXZ;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldXZ = worldPos.xz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uPointer;
      uniform vec3 uAccent;
      uniform float uOpacity;
      uniform float uFlatten;

      varying vec2 vWorldXZ;
      varying vec2 vUv;

      float gridLine(vec2 coord, float scale, float thickness) {
        vec2 scaled = coord * scale;
        vec2 deriv = fwidth(scaled);
        vec2 grid = abs(fract(scaled - 0.5) - 0.5) / max(deriv, vec2(0.0001));
        float line = min(grid.x, grid.y);
        return 1.0 - min(line / thickness, 1.0);
      }

      void main() {
        vec2 p = vUv - vec2(0.5);
        float dist = length(p * 2.0);

        // Dual-scale crisp architectural grid
        float majorGrid = gridLine(p, 14.0, 1.15);
        float minorGrid = gridLine(p, 42.0, 0.9) * 0.3;
        float grid = max(majorGrid, minorGrid);

        // Central pedestal bounce light + pointer-shifted volumetric reflection pool
        float pedestalGlow = exp(-dot(p * 2.6, p * 2.6) * 2.4);
        vec2 reflectCenter = vec2(uPointer.x * 0.24, -uPointer.y * 0.24);
        float pointerReflect = exp(-dot((p - reflectCenter) * 3.1, (p - reflectCenter) * 3.1) * 3.0);

        // Sweeping radial pulse ring on the floor
        float pulse = 0.5 + 0.5 * sin(dist * 10.0 - uTime * 1.8);
        float ringReflection = smoothstep(0.45, 0.0, abs(dist - 0.38)) * 0.25 * pulse;

        float radialFade = smoothstep(0.98, 0.12, dist);

        vec3 baseTint = vec3(0.04, 0.14, 0.24);
        vec3 col = baseTint * grid * 0.8;
        col += uAccent * grid * (0.28 + pedestalGlow * 0.72 + pointerReflect * 0.85);
        col += uAccent * (pedestalGlow * 0.22 + pointerReflect * 0.18 + ringReflection);

        float alpha = (grid * 0.45 + pedestalGlow * 0.24 + pointerReflect * 0.18) * radialFade;
        alpha *= uOpacity * (1.0 - uFlatten * 0.82);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  });
}

/**
 * Translucent upward volumetric projection beam rising from the glass pedestal.
 */
export function createProjectionBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x29d8ff) },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        // Soften silhouette edges via fresnel falloff
        vec3 viewDir = normalize(vViewPos);
        float ndotv = abs(dot(normalize(vNormalView), viewDir));
        float edgeFade = pow(ndotv, 1.45);

        // Fade bottom-to-top from strong pedestal emitter to atmospheric mist
        float verticalFade = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - vUv.y, 1.85);

        // Subtle upward holographic scan stripes
        float rays = 0.72 + 0.28 * sin(vUv.x * 38.0 + uTime * 0.8);
        float scanWave = 0.85 + 0.15 * sin(vUv.y * 22.0 - uTime * 2.2);

        float alpha = edgeFade * verticalFade * rays * scanWave * 0.26 * uIntensity;
        gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.45));
      }
    `,
  });
}
