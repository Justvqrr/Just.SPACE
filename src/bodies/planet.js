import * as THREE from 'three';
import { generatePlanetTexture, generateMoonTexture, generateRingTexture } from '../textures/planet-textures.js';
import { positionFromMeanAnomaly } from '../physics/orbital.js';
import { createAtmosphereMaterial } from '../textures/sun-shader.js';

function getDisplayRadius(size) {
  return Math.pow(size / 6371, 0.5) * 1.0;
}

export function createPlanet(planetData, isDwarf = false) {
  const group = new THREE.Group();
  group.name = planetData.id;
  group.userData.kind = isDwarf ? 'dwarf' : 'planet';
  group.userData.data = planetData;

  const displayRadius = isDwarf ? Math.max(0.35, getDisplayRadius(planetData.size) * 0.8) : getDisplayRadius(planetData.size);

  const geom = new THREE.SphereGeometry(displayRadius, 48, 32);
  const tex = generatePlanetTexture(planetData.id, planetData.color, isDwarf ? 128 : 256);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.85,
    metalness: 0.05,
    emissive: new THREE.Color(planetData.color).multiplyScalar(0.04),
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.userData.pickable = true;
  mesh.userData.kind = group.userData.kind;
  mesh.userData.data = planetData;
  mesh.userData.info = buildInfo(planetData);
  group.add(mesh);
  group.userData.mesh = mesh;
  group.userData.radius = displayRadius;

  if (planetData.id === 'saturn') {
    addRings(mesh, displayRadius, 1.4, 2.3);
  } else if (planetData.id === 'uranus') {
    const ring = addRings(mesh, displayRadius, 1.6, 1.9);
    if (ring) {
      ring.rotation.z = Math.PI / 2;
      ring.rotation.x = 0;
      ring.material.opacity = 0.35;
    }
  } else if (planetData.id === 'jupiter') {
    const ring = addRings(mesh, displayRadius, 1.4, 1.6);
    if (ring) ring.material.opacity = 0.15;
  }

  if (planetData.id === 'earth' || planetData.id === 'venus') {
    const atmosGeom = new THREE.SphereGeometry(displayRadius * 1.08, 32, 16);
    const atmosMat = createAtmosphereMaterial(planetData.id === 'earth' ? 0x4499ff : 0xffcc66);
    const atmos = new THREE.Mesh(atmosGeom, atmosMat);
    mesh.add(atmos);
  }

  return { group, mesh, displayRadius };
}

function addRings(planetMesh, radius, innerMul, outerMul) {
  const inner = radius * innerMul;
  const outer = radius * outerMul;
  const geom = new THREE.RingGeometry(inner, outer, 128, 1);
  const tex = generateRingTexture();
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(geom, mat);
  ring.rotation.x = Math.PI / 2;
  ring.rotation.z = 0.47;
  ring.userData.isRing = true;
  planetMesh.add(ring);
  return ring;
}

function buildInfo(planetData) {
  const stats = {
    'Yörünge (AU)': planetData.a.toFixed(3),
    'Periyot': `${planetData.period.toFixed(1)} gün`,
    'Eksen Eğikliği': `${planetData.i.toFixed(2)}°`,
    'Yarıçap': `${planetData.size.toLocaleString('tr-TR')} km`,
    'Kütle': `${planetData.mass} × Dünya`,
    'Ort. Sıcaklık': `${planetData.temp} °C`,
  };
  return {
    name: planetData.name,
    subtitle: planetData.subtitle,
    stats,
    desc: planetData.desc,
  };
}

export function updatePlanetPosition(planetGroup, planetData, daysSinceJ2000) {
  const pos = positionFromMeanAnomaly(planetData, daysSinceJ2000);
  planetGroup.position.copy(pos);
  const mesh = planetGroup.userData.mesh;
  if (mesh) {
    const spinPeriod = Math.abs(planetData.rotation) / 24;
    const spinDir = planetData.rotation < 0 ? -1 : 1;
    mesh.rotation.y = (daysSinceJ2000 / spinPeriod) * Math.PI * 2 * spinDir;
  }
}

export function createMoon(moonData, planetDisplayRadius) {
  const displayRadius = Math.max(0.06, Math.pow(moonData.size / 6371, 0.5) * 0.3);
  const geom = new THREE.SphereGeometry(displayRadius, 16, 12);
  const tex = generateMoonTexture(moonData.color, 64);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.9,
    metalness: 0.0,
  });
  const mesh = new THREE.Mesh(geom, mat);

  const orbitRadius = planetDisplayRadius + 0.4 + (moonData.distance * 30);

  return {
    mesh,
    displayRadius,
    orbitRadius,
    period: moonData.period,
    name: moonData.name,
  };
}
