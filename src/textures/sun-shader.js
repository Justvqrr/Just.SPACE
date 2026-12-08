import * as THREE from 'three';

export function createSunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorHot: { value: new THREE.Color(0xfff3c0) },
      uColorMid: { value: new THREE.Color(0xffaa33) },
      uColorCool: { value: new THREE.Color(0xcc3300) },
      uColorDeep: { value: new THREE.Color(0x330800) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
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
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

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
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = vUv * vec2(8.0, 4.0);
        float t = uTime * 0.12;
        float n1 = fbm(p + vec2(t * 0.6, t * 0.4));
        float n2 = fbm(p * 1.8 - vec2(t * 0.9, t * 0.3));
        float n3 = fbm(p * 3.1 + vec2(t * 0.4, t * 1.1));
        float mixv = clamp(n1 * 0.55 + n2 * 0.3 + n3 * 0.15, 0.0, 1.0);
        vec3 col = mix(uColorDeep, uColorCool, smoothstep(0.0, 0.3, mixv));
        col = mix(col, uColorMid, smoothstep(0.3, 0.65, mixv));
        col = mix(col, uColorHot, smoothstep(0.65, 1.0, mixv));
        float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPos)));
        col += vec3(1.0, 0.7, 0.3) * rim * 0.3;
        float granule = fbm(p * 6.0 + vec2(t * 2.0, t * 1.5)) * 0.15;
        col += vec3(granule);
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
      uColorOuter: { value: new THREE.Color(0xff4400) },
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
      uniform vec3 uColorOuter;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        float intensity = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 3.0);
        float flicker = 0.85 + 0.15 * sin(uTime * 2.0 + vNormal.x * 3.0);
        vec3 col = mix(uColorOuter, uColorInner, intensity) * intensity * flicker;
        gl_FragColor = vec4(col, intensity * 0.6);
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
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float intensity = pow(0.72 - dot(normalize(vNormal), normalize(vViewPos)), 4.0);
        gl_FragColor = vec4(uColor * intensity, intensity * 0.9);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
}
