import * as THREE from 'three';
import { LAGRANGE_POINTS } from '../data/lagrange.js';

export function createLagrangePoints() {
  const group = new THREE.Group();
  group.name = 'lagrange-points';
  group.userData.lagrangeMarkers = [];

  for (const lp of LAGRANGE_POINTS) {
    const marker = new THREE.Group();
    marker.userData.pickable = true;
    marker.userData.kind = 'lagrange';
    marker.userData.id = lp.id;
    marker.userData.info = {
      name: `${lp.id} — Lagrange Noktası`,
      subtitle: lp.kind === 'stable' ? 'Kararlı Denge Noktası' : 'Kararsız Denge Noktası',
      stats: {
        'Sistem': 'Güneş — Dünya',
        'Tür': lp.kind === 'stable' ? 'Kararlı (L4/L5)' : 'Kararsız (L1/L2/L3)',
      },
      desc: lp.desc,
    };

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 12, 8),
      new THREE.MeshBasicMaterial({ color: lp.color })
    );
    marker.add(sphere);

    const ringGeom = new THREE.RingGeometry(0.6, 0.75, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: lp.color,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.rotation.x = -Math.PI / 2;
    marker.add(ring);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 16, 12),
      new THREE.MeshBasicMaterial({
        color: lp.color,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    marker.add(halo);

    group.add(marker);
    group.userData.lagrangeMarkers.push({ id: lp.id, marker, data: lp });
  }

  return group;
}

export function updateLagrangePoints(group, earthPos) {
  if (!group || !earthPos) return;
  const markers = group.userData.lagrangeMarkers;
  if (!markers) return;

  const earthDist = earthPos.length();
  if (earthDist < 0.1) return;

  const earthDir = earthPos.clone().normalize();
  const yAxis = new THREE.Vector3(0, 1, 0);

  for (const { id, marker, data } of markers) {
    if (id === 'L1') {
      marker.position.copy(earthDir).multiplyScalar(earthDist * 0.985);
    } else if (id === 'L2') {
      marker.position.copy(earthDir).multiplyScalar(earthDist * 1.015);
    } else if (id === 'L3') {
      marker.position.copy(earthDir).multiplyScalar(-earthDist);
    } else if (id === 'L4') {
      const dir = earthDir.clone().applyAxisAngle(yAxis, Math.PI / 3);
      marker.position.copy(dir).multiplyScalar(earthDist);
    } else if (id === 'L5') {
      const dir = earthDir.clone().applyAxisAngle(yAxis, -Math.PI / 3);
      marker.position.copy(dir).multiplyScalar(earthDist);
    }
  }
}
