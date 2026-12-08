import * as THREE from 'three';
import { createSunMaterial, createCoronaMaterial } from '../textures/sun-shader.js';
import { CONFIG } from '../config.js';

export function createSun() {
  const group = new THREE.Group();
  group.name = 'sun';

  const geom = new THREE.SphereGeometry(CONFIG.SUN_RADIUS, 64, 32);
  const mat = createSunMaterial();
  const core = new THREE.Mesh(geom, mat);
  group.add(core);

  const coronaGeom = new THREE.SphereGeometry(CONFIG.SUN_RADIUS * 1.35, 48, 24);
  const coronaMat = createCoronaMaterial();
  const corona = new THREE.Mesh(coronaGeom, coronaMat);
  group.add(corona);

  const outerGeom = new THREE.SphereGeometry(CONFIG.SUN_RADIUS * 2.2, 32, 16);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xff6622,
    transparent: true,
    opacity: 0.06,
    side: THREE.BackSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outer = new THREE.Mesh(outerGeom, outerMat);
  group.add(outer);

  group.userData.pickable = true;
  group.userData.kind = 'sun';
  group.userData.coreMesh = core;
  group.userData.coronaMesh = corona;
  group.userData.info = {
    name: 'GÜNEŞ',
    subtitle: 'G2V Anakol Yıldızı',
    stats: {
      'Çap': '1.392.700 km',
      'Kütle': '333.000 × Dünya',
      'Yüzey Sıcaklığı': '5.500 °C',
      'Çekirdek Sıcaklığı': '15.000.000 °C',
      'Yaş': '4,6 milyar yıl',
      'Tür': 'Sarı cüce (G2V)',
    },
    desc: 'Güneş Sistemi kütlesinin %99,86\'sı Güneş\'te. Her saniye 600 milyon ton hidrojen helyuma dönüşüyor.',
  };

  return group;
}

export function updateSun(sunGroup, elapsed) {
  if (!sunGroup) return;
  const core = sunGroup.userData.coreMesh;
  const corona = sunGroup.userData.coronaMesh;
  if (core && core.material.uniforms && core.material.uniforms.uTime) {
    core.material.uniforms.uTime.value = elapsed;
  }
  if (corona && corona.material.uniforms && corona.material.uniforms.uTime) {
    corona.material.uniforms.uTime.value = elapsed;
  }
}
