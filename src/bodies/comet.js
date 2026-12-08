import * as THREE from 'three';
import { orbitPoints } from '../physics/orbital.js';
import { CONFIG } from '../config.js';

export function createComet(cometData) {
  const group = new THREE.Group();
  group.name = cometData.id;
  group.userData.pickable = true;
  group.userData.kind = 'comet';
  group.userData.data = cometData;

  const nucleusGeom = new THREE.IcosahedronGeometry(cometData.nucleusSize, 1);
  const nucleusMat = new THREE.MeshStandardMaterial({
    color: cometData.color,
    roughness: 1.0,
    metalness: 0.0,
    flatShading: true,
  });
  const nucleus = new THREE.Mesh(nucleusGeom, nucleusMat);
  nucleus.userData.pickable = true;
  nucleus.userData.kind = 'comet';
  nucleus.userData.data = cometData;
  group.add(nucleus);

  const comaGeom = new THREE.SphereGeometry(cometData.nucleusSize * 4, 16, 12);
  const comaMat = new THREE.MeshBasicMaterial({
    color: cometData.tailColor,
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coma = new THREE.Mesh(comaGeom, comaMat);
  group.add(coma);

  const tailLength = 8;
  const tailGeom = new THREE.ConeGeometry(1.2, tailLength, 12, 1, true);
  tailGeom.translate(0, -tailLength / 2, 0);
  const tailMat = new THREE.MeshBasicMaterial({
    color: cometData.tailColor,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const tail = new THREE.Mesh(tailGeom, tailMat);
  tail.userData.cometTail = true;
  group.add(tail);

  const orbitLine = buildCometOrbit(cometData);

  group.userData.info = {
    name: cometData.name,
    subtitle: 'Kuyruklu Yıldız',
    stats: cometData.info || {},
    desc: cometData.desc,
  };
  group.userData.nucleus = nucleus;
  group.userData.coma = coma;
  group.userData.tail = tail;
  group.userData.orbitLine = orbitLine;

  return { group, orbitLine };
}

function buildCometOrbit(cometData) {
  const fakePlanet = {
    a: cometData.a, e: cometData.e, i: cometData.i,
    om: cometData.om, w: cometData.w,
  };
  const points = orbitPoints(fakePlanet, 512);
  const geom = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({
    color: cometData.color,
    transparent: true,
    opacity: 0.15,
  });
  return new THREE.Line(geom, mat);
}

export function updateCometTail(cometGroup) {
  const tail = cometGroup.userData.tail;
  if (!tail) return;
  const worldPos = new THREE.Vector3();
  cometGroup.getWorldPosition(worldPos);
  const distFromSun = worldPos.length();
  const dir = worldPos.clone().normalize();
  const refUp = new THREE.Vector3(0, 1, 0);
  if (Math.abs(dir.dot(refUp)) > 0.95) refUp.set(1, 0, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir
  );
  tail.quaternion.copy(quaternion);
  const solarWindFactor = Math.max(0.4, Math.min(3, 15 / distFromSun));
  tail.scale.set(solarWindFactor, solarWindFactor * 1.5, solarWindFactor);
  const coma = cometGroup.userData.coma;
  if (coma) {
    const cScale = Math.max(0.5, Math.min(2.5, 8 / distFromSun));
    coma.scale.setScalar(cScale);
  }
}
