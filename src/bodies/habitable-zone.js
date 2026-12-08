import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createHabitableZone() {
  const inner = CONFIG.HABITABLE_ZONE_INNER * CONFIG.AU_TO_UNITS;
  const outer = CONFIG.HABITABLE_ZONE_OUTER * CONFIG.AU_TO_UNITS;

  const geom = new THREE.RingGeometry(inner, outer, 128, 1);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x00ff66,
    transparent: true,
    opacity: 0.09,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(geom, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.5;
  ring.name = 'habitable-zone';

  const innerLine = new THREE.Mesh(
    new THREE.RingGeometry(inner - 0.05, inner + 0.05, 128),
    new THREE.MeshBasicMaterial({ color: 0x00ff66, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
  );
  innerLine.rotation.x = -Math.PI / 2;
  innerLine.position.y = -0.5;

  const outerLine = new THREE.Mesh(
    new THREE.RingGeometry(outer - 0.05, outer + 0.05, 128),
    new THREE.MeshBasicMaterial({ color: 0x00ff66, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
  );
  outerLine.rotation.x = -Math.PI / 2;
  outerLine.position.y = -0.5;

  const group = new THREE.Group();
  group.add(ring, innerLine, outerLine);
  group.name = 'habitable-zone-group';
  return group;
}
