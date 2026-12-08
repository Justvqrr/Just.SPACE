import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createSpacecraft(scData) {
  const group = new THREE.Group();
  group.name = scData.id;
  group.userData.pickable = true;
  group.userData.kind = 'spacecraft';
  group.userData.data = scData;

  const bodyGeom = new THREE.OctahedronGeometry(0.35, 0);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: scData.color,
    roughness: 0.4,
    metalness: 0.7,
    emissive: new THREE.Color(scData.color).multiplyScalar(0.15),
  });
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.userData.pickable = true;
  body.userData.kind = 'spacecraft';
  body.userData.data = scData;
  group.add(body);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.7, 24),
    new THREE.MeshBasicMaterial({
      color: scData.color,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  group.userData.info = {
    name: scData.name,
    subtitle: 'Uzay Aracı',
    stats: scData.info || {},
    desc: scData.desc,
  };
  group.userData.body = body;
  group.userData.ring = ring;

  if (scData.basePos) {
    group.position.set(...scData.basePos);
  }

  return group;
}

export function updateSpacecraft(scGroup, scData, daysSinceJ2000, dt) {
  if (scData.orbitRadius) {
    const angle = (daysSinceJ2000 / scData.orbitPeriod) * Math.PI * 2;
    scGroup.position.set(
      Math.cos(angle) * scData.orbitRadius,
      Math.sin(angle * 0.5) * 1.5,
      Math.sin(angle) * scData.orbitRadius
    );
  } else if (scData.drift) {
    const t = daysSinceJ2000 * 0.001;
    scGroup.position.set(
      scData.basePos[0] + scData.drift[0] * t,
      scData.basePos[1] + scData.drift[1] * t,
      scData.basePos[2] + scData.drift[2] * t
    );
  }
  if (scGroup.userData.ring) {
    scGroup.userData.ring.rotation.z += dt * 0.5;
  }
  if (scGroup.userData.body) {
    scGroup.userData.body.rotation.y += dt * 0.3;
    scGroup.userData.body.rotation.x += dt * 0.2;
  }
}
