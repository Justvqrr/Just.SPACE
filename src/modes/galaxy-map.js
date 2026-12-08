import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class GalaxyMapMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'galaxy-map';
    this.root.visible = false;
    this.pickables = [];
    this.labels = [];
  }

  build() {
    this.scene.add(this.root);

    const milkyMarker = new THREE.Group();
    milkyMarker.userData.pickable = true;
    milkyMarker.userData.kind = 'milky-way-locator';
    milkyMarker.userData.info = {
      name: 'SAMANYOLU',
      subtitle: 'Sarmal Galaksi',
      stats: {
        'Yıldız Sayısı': '100-400 milyar',
        'Çap': '100.000 ışık yılı',
        'Yaş': '13.6 milyar yıl',
      },
      desc: 'İçinde bulunduğumuz sarmal galaksi. Yerel Grubun merkezindeki en büyük iki galaksiden biri.',
    };
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xaaccff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    milkyMarker.add(halo);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(4, 20, 12),
      new THREE.MeshBasicMaterial({ color: 0xeeeeff })
    );
    milkyMarker.add(core);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(18, 19, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = Math.PI / 2;
    milkyMarker.add(ring);
    const label = createLabel('SAMANYOLU', 24);
    milkyMarker.add(label);
    this.labels.push(label);
    this.root.add(milkyMarker);
    this.pickables.push(milkyMarker);

    const galaxies = [
      { name: 'ANDROMEDA (M31)', pos: [-90, 12, 40], size: 10, color: 0xffccaa, info: 'En yakın büyük sarmal galaksi, 2.5 milyon ışık yılı' },
      { name: 'TRIANGULUM (M33)', pos: [-60, -8, -80], size: 6, color: 0xaaccff, info: 'Yerel Grubun üçüncü büyük galaksisi' },
      { name: 'LMC', pos: [30, 20, 25], size: 4, color: 0xcceeff, info: 'Büyük Macellan Bulutu, Samanyolu uydusu' },
      { name: 'SMC', pos: [50, -15, 10], size: 3, color: 0xcceeff, info: 'Küçük Macellan Bulutu' },
      { name: 'CENTAURUS A', pos: [-200, -30, 150], size: 5, color: 0xffaa88, info: 'Aktif galaktik çekirdek barındıran eliptik galaksi' },
      { name: 'SOMBRERO (M104)', pos: [180, 40, -120], size: 5, color: 0xffeecc, info: 'Şapka silüetli sarmal galaksi' },
      { name: 'WHIRLPOOL (M51)', pos: [250, -20, 200], size: 6, color: 0xaaddff, info: 'Etkileşen sarmal galaksi çifti' },
      { name: 'VIRGO KÜMESİ', pos: [-350, 0, -300], size: 12, color: 0xff99cc, info: '2000+ galaksi içeren küme, 54 milyon ışık yılı' },
      { name: 'COMA KÜMESİ', pos: [400, 30, 350], size: 14, color: 0xff99cc, info: '1000+ galaksi, 320 milyon ışık yılı' },
      { name: 'FORNAX KÜMESİ', pos: [-450, -20, 400], size: 10, color: 0xff99cc, info: 'Güney yarımkürede büyük küme' },
    ];

    for (const g of galaxies) {
      const group = new THREE.Group();
      group.position.set(...g.pos);
      group.userData.pickable = true;
      group.userData.kind = 'galaxy';
      group.userData.info = {
        name: g.name,
        subtitle: 'Galaksi',
        stats: { 'Tür': 'Gözlem verisi' },
        desc: g.info,
      };
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(g.size, 24, 16),
        new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.85 })
      );
      group.add(body);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(g.size * 2.2, 16, 10),
        new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      group.add(halo);
      const label = createLabel(g.name, g.size * 2.5);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }

    const voids = [
      { pos: [200, 20, 400] }, { pos: [-400, -30, -100] }, { pos: [100, -40, -450] },
    ];
    for (const v of voids) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(30, 31, 64),
        new THREE.MeshBasicMaterial({ color: 0x4400aa, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
      );
      ring.position.set(...v.pos);
      ring.rotation.x = Math.PI / 2;
      this.root.add(ring);
    }
  }

  update(daysSinceJ2000, dt) {
    this.root.rotation.y += dt * 0.003;
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
