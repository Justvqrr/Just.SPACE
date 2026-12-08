import * as THREE from 'three';

export function createSunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorHot: { value: new THREE.Color(0xfff6d0) },
      uColorMid: { value: new THREE.Color(0xffaa33) },
      uColorCool: { value: new THREE.Color(0xcc4400) },
      uColorDeep: { value: new THREE.Color(0x2a0500) },
      uColorSpot: { value: new THREE.Color(0x552200) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorHot;
      uniform vec3 uColorMid;
      uniform vec3 uColorCool;
      uniform vec3 uColorDeep;
      uniform vec3 uColorSpot;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 6; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }
      float voronoi(vec2 p) {
        vec2 n = floor(p);
        vec2 f = fract(p);
        float md = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = vec2(hash(n + g), hash(n + g + 17.0));
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < md) md = d;
          }
        }
        return sqrt(md);
      }

      void main() {
        vec2 p = vUv * vec2(10.0, 5.0);
        float t = uTime * 0.08;

        float cells = voronoi(p * 4.0 + vec2(t, t * 0.5));
        float granule = 1.0 - smoothstep(0.0, 0.7, cells);
        float n1 = fbm(p + vec2(t * 0.6, t * 0.4));
        float n2 = fbm(p * 2.2 - vec2(t * 1.2, t * 0.5));
        float n3 = fbm(p * 4.0 + vec2(t * 0.8, t * 1.4));

        float mixv = clamp(n1 * 0.45 + n2 * 0.3 + n3 * 0.15 + granule * 0.4, 0.0, 1.0);

        vec3 col = mix(uColorDeep, uColorCool, smoothstep(0.0, 0.25, mixv));
        col = mix(col, uColorMid, smoothstep(0.25, 0.55, mixv));
        col = mix(col, uColorHot, smoothstep(0.55, 0.85, mixv));

        float spot = fbm(p * 1.5 + vec2(t * 0.3, t * 0.2));
        spot = smoothstep(0.7, 0.9, spot);
        col = mix(col, uColorSpot, spot * 0.7);

        float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPos)));
        col += vec3(1.0, 0.65, 0.25) * pow(rim, 2.5) * 0.5;

        float pulse = 0.94 + 0.06 * sin(uTime * 0.8);
        col *= pulse;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createCoronaMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color(0xffcc55) },
      uColorMid: { value: new THREE.Color(0xff6622) },
      uColorOuter: { value: new THREE.Color(0xaa2200) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorInner;
      uniform vec3 uColorMid;
      uniform vec3 uColorOuter;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        float intensity = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 2.5);
        float flicker = 0.8 + 0.2 * sin(uTime * 1.7 + vNormal.x * 5.0 + vNormal.y * 3.0);
        float n = hash(floor(vNormal.xy * 40.0 + uTime * 0.2));
        float noise = 0.85 + n * 0.15;
        vec3 col;
        if (intensity < 0.5) {
          col = mix(uColorOuter, uColorMid, intensity * 2.0);
        } else {
          col = mix(uColorMid, uColorInner, (intensity - 0.5) * 2.0);
        }
        gl_FragColor = vec4(col * intensity * flicker * noise, intensity * 0.7);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

export function createAtmosphereMaterial(color = 0x3399ff) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldNormal;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        float intensity = pow(0.72 - dot(normalize(vNormal), normalize(vViewPos)), 3.5);
        float variation = 0.85 + 0.15 * hash(vWorldNormal.xy * 50.0 + uTime * 0.1);
        vec3 col = uColor * intensity * variation;
        gl_FragColor = vec4(col, intensity * 0.9);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
}
