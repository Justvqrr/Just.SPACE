import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createGravityGrid(visualMass, radius) {
  const segs = CONFIG.GRAVITY_GRID_SEGMENTS;
  const geom = new THREE.PlaneGeometry(radius * 2, radius * 2, segs, segs);
  geom.rotateX(-Math.PI / 2);

  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const color = new THREE.Color();

  const warp = (x, z) => {
    const d = Math.sqrt(x * x + z * z);
    const potential = -CONFIG.GRAVITY_STRENGTH_SCALE * visualMass / (d + 0.5);
    return Math.max(-radius * 0.5, potential);
  };

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, warp(x, z));

    const d = Math.sqrt(x * x + z * z);
    const t = Math.min(1, d / radius);
    color.setHSL(0.55 - t * 0.12, 0.9, 0.2 + (1 - t) * 0.55);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0.55 } },
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        vColor = color;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float fade = 1.0 - smoothstep(0.3, 1.0, d);
        if (fade < 0.01) discard;
        gl_FragColor = vec4(vColor, uOpacity * fade);
      }
    `,
    transparent: true,
    wireframe: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.userData.isGravityGrid = true;
  return mesh;
}

export function visualMassFromReal(realMass) {
  return Math.max(1, Math.log10(realMass + 1) * 2);
}

export function gridRadiusFromMass(realMass) {
  return Math.max(1.5, Math.min(4, 1.5 + Math.log10(realMass + 1) * 0.5));
}
