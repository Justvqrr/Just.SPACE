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
    const potential = -CONFIG.GRAVITY_STRENGTH_SCALE * visualMass / (d + 0.8);
    const minY = -radius * 0.75;
    return Math.max(minY, potential);
  };

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = warp(x, z);
    pos.setY(i, y);

    const d = Math.sqrt(x * x + z * z);
    const t = Math.min(1, d / radius);
    const hue = 0.55 - t * 0.15;
    const light = 0.2 + (1 - t) * 0.55;
    color.setHSL(hue, 0.95, light);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.userData.isGravityGrid = true;
  return mesh;
}

export function visualMassFromReal(realMass) {
  return 5 + Math.log10(realMass + 1) * 30;
}

export function gridRadiusFromMass(realMass) {
  return 10 + visualMassFromReal(realMass) * 0.35;
}
