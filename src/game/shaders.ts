import * as THREE from 'three';

/**
 * Sky dome with twilight indigo zenith, warm village horizon blush,
 * sparkling starfield, and undulating Aurora Borealis ribbons.
 */
export function createAuroraSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uHueShift: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uProgress;
      uniform float uHueShift;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        float elev = clamp(d.y, 0.0, 1.0);

        // Deep Nordic twilight gradient warming gently as cottages light up
        vec3 zenith = mix(vec3(0.025, 0.055, 0.14), vec3(0.05, 0.09, 0.21), uProgress);
        vec3 midSky = mix(vec3(0.075, 0.15, 0.30), vec3(0.11, 0.20, 0.36), uProgress);
        vec3 horizon = mix(vec3(0.16, 0.22, 0.36), vec3(0.32, 0.25, 0.34), uProgress);

        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, elev));
        col = mix(col, zenith, smoothstep(0.24, 0.85, elev));

        // Soft glowing moon halo in the upper sky
        vec3 moonDir = normalize(vec3(0.42, 0.48, -0.76));
        float moonDot = max(dot(d, moonDir), 0.0);
        col += vec3(0.75, 0.84, 1.0) * pow(moonDot, 48.0) * 0.28;
        col += vec3(1.0, 0.98, 0.92) * smoothstep(0.9978, 0.9986, moonDot) * 1.15;

        // Sparkling stars
        vec2 starUv = vec2(atan(d.z, d.x) * 34.0, d.y * 74.0);
        vec2 cell = floor(starUv);
        vec2 local = fract(starUv) - 0.5;
        float rnd = hash(cell);
        if (rnd > 0.93 && elev > 0.08) {
          float dist = length(local);
          float twinkle = 0.6 + 0.4 * sin(uTime * (2.2 + rnd * 4.2) + rnd * 62.0);
          float star = smoothstep(0.14, 0.0, dist) * twinkle * smoothstep(0.08, 0.24, elev);
          col += mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.92, 0.72), fract(rnd * 17.0)) * star * 1.6;
        }

        // Flowing Aurora Borealis ribbons — vibrant emerald, cyan, and rose curtains
        if (elev > 0.08) {
          float angle = atan(d.z, d.x);
          vec2 auv1 = vec2(angle * 2.6 + uTime * 0.032, elev * 2.9 - sin(angle * 2.2 + uTime * 0.14) * 0.34);
          vec2 auv2 = vec2(angle * 2.1 - uTime * 0.024 + 3.4, elev * 2.4 + cos(angle * 1.9 - uTime * 0.11) * 0.3);
          float band1 = fbm(auv1 * vec2(1.5, 2.4));
          float band2 = fbm(auv2 * vec2(1.7, 2.2));
          float ribbon1 = smoothstep(0.36, 0.72, band1) * exp(-pow((elev - 0.31) * 4.5, 2.0));
          float ribbon2 = smoothstep(0.40, 0.76, band2) * exp(-pow((elev - 0.43) * 4.2, 2.0));

          float ray = 0.58 + 0.42 * sin(angle * 36.0 + uTime * 0.75 + band1 * 9.5);
          vec3 green = mix(vec3(0.12, 0.98, 0.64), vec3(0.14, 0.80, 1.0), clamp(uHueShift + elev * 0.45, 0.0, 1.0));
          vec3 rose = mix(vec3(0.95, 0.35, 0.72), vec3(1.0, 0.72, 0.38), uProgress * 0.35);
          float strength = 0.72 + uProgress * 0.55;
          col += (green * ribbon1 * ray + rose * ribbon2 * 0.82) * strength * smoothstep(0.08, 0.2, elev);
        }

        // Gentle fade below horizon
        col = mix(horizon * 0.85, col, smoothstep(0.46, 0.52, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Translucent frozen pond surface with crystalline subsurface ice cracks and aurora reflections.
 */
export function createFrozenIceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uProgress;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(41.1, 289.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        float r = length(centered);
        float n = noise(vWorldPos.xz * 0.45);
        float streak = sin(vWorldPos.x * 1.4 + vWorldPos.z * 0.7 + n * 4.0) * 0.5 + 0.5;
        float crack = smoothstep(0.47, 0.50, abs(noise(vWorldPos.xz * 1.35) - 0.5));

        vec3 deepIce = vec3(0.14, 0.34, 0.56);
        vec3 shallowIce = vec3(0.42, 0.68, 0.88);
        vec3 auroraTint = vec3(0.26, 0.84, 0.70);
        vec3 warmGlow = vec3(1.0, 0.76, 0.42);

        vec3 col = mix(deepIce, shallowIce, streak * 0.55 + n * 0.25);
        col = mix(col, auroraTint, (0.14 + uProgress * 0.14) * (0.5 + 0.5 * sin(uTime * 0.6 + vWorldPos.x * 0.25)));
        col = mix(col, warmGlow, uProgress * 0.18 * (1.0 - r * 0.4));
        col += vec3(0.86, 0.96, 1.0) * crack * 0.18;

        // Soft snow-dusted pond rim
        col = mix(col, vec3(0.86, 0.92, 0.99), smoothstep(0.76, 0.98, r));
        float alpha = smoothstep(1.04, 0.82, r) * 0.94;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Rising golden chimney thermal updraft column with swirling vertical ribbons.
 */
export function createUpdraftMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.7 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float spiral1 = sin(vUv.x * 18.84955 + vUv.y * 8.0 - uTime * 3.8);
        float spiral2 = sin(vUv.x * 12.56637 - vUv.y * 10.0 - uTime * 2.9);
        float ribbon = smoothstep(0.25, 0.95, spiral1 * 0.6 + spiral2 * 0.4);
        float vFade = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float alpha = (ribbon * 0.55 + 0.12) * vFade * uOpacity;
        vec3 col = mix(vec3(1.0, 0.65, 0.22), vec3(1.0, 0.94, 0.72), vUv.y);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Expanding 3D golden harmonic bell wave ring/shell.
 */
export function createResonanceWaveMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uAlpha: { value: 0 },
      uColor: { value: new THREE.Color(0xffcf6a) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAlpha;
      uniform vec3 uColor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), 2.6);
        float bands = 0.62 + 0.38 * sin(vUv.y * 24.0 - uTime * 10.0);
        float alpha = uAlpha * (0.14 + fresnel * 0.86) * bands;
        gl_FragColor = vec4(uColor * 1.02, alpha);
      }
    `,
  });
}
