import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02000a, 0.000015);

  const ambient = new THREE.AmbientLight(0x334466, 0.35);
  scene.add(ambient);

  const sunLight = new THREE.PointLight(0xffaa44, 12000, 0, 1.6);
  sunLight.position.set(0, 0, 0);
  sunLight.userData.isSunLight = true;
  scene.add(sunLight);

  const fillLight = new THREE.HemisphereLight(0x3355aa, 0x110022, 0.35);
  scene.add(fillLight);

  return scene;
}

export function createStarfield() {
  const count = CONFIG.STAR_COUNT;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = CONFIG.STAR_RADIUS_MIN + Math.random() * (CONFIG.STAR_RADIUS_MAX - CONFIG.STAR_RADIUS_MIN);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const t = Math.random();
    if (t < 0.55) color.setHex(0xffffff);
    else if (t < 0.8) color.setHex(0xaaccff);
    else if (t < 0.92) color.setHex(0xffddaa);
    else if (t < 0.98) color.setHex(0xff8866);
    else color.setHex(0xff5599);

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 2,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geom, mat);
  points.name = 'starfield';
  return points;
}
