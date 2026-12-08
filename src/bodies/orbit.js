import * as THREE from 'three';
import { orbitPoints } from '../physics/orbital.js';
import { CONFIG } from '../config.js';

export function createOrbitLine(planet, opts = {}) {
  const segments = opts.segments || 256;
  const pts = orbitPoints(planet, segments);
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color: opts.color || CONFIG.COLOR_ORBIT,
    transparent: true,
    opacity: opts.opacity !== undefined ? opts.opacity : 0.28,
  });
  const line = new THREE.Line(geom, mat);
  line.userData.baseColor = (opts.color || CONFIG.COLOR_ORBIT);
  return line;
}
