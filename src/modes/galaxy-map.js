import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class GalaxyMapMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'galaxy-map';
    this.root.visible = false;
    this.root.scale.setScalar(6);
    this.pickables = [];
    this.labels = [];
    this.time = 0;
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
        'Tip': 'Çubuklu sarmal',
      },
      desc: 'İçinde bulunduğumuz sarmal galaksi. Yerel Grubun en büyük iki üyesinden biri.',
    };
    const mwHalo = new THREE.Mesh(
      new THREE.SphereGeometry(3, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xaaccff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    milkyMarker.add(mwHalo);
    const mwCore = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xeeeeff })
    );
    milkyMarker.add(mwCore);
    const mwRing = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.8, 40),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })
    );
    mwRing.rotation.x = Math.PI / 2;
    milkyMarker.add(mwRing);
    const mwLabel = createLabel('SAMANYOLU', 4);
    milkyMarker.add(mwLabel);
    this.labels.push(mwLabel);
    this.root.add(milkyMarker);
    this.pickables.push(milkyMarker);
    this.milkyMarker = milkyMarker;

    const galaxies = [
      {
        name: 'ANDROMEDA (M31)', pos: [-12, 1, 6], size: 4.5, color: 0xffddaa,
        info: 'En yakın büyük sarmal galaksi. 2,5 milyon ışık yılı uzaklıkta. ~4.5 milyar yıl sonra Samanyolu ile çarpışacak.',
        sub: '2,5 milyon ışık yılı',
      },
      {
        name: 'TRIANGULUM (M33)', pos: [-8, -1, -10], size: 2.4, color: 0xaaccff,
        info: 'Yerel Grubun üçüncü büyük galaksisi. 2,7 milyon ışık yılı uzaklıkta.',
        sub: '2,7 milyon ışık yılı',
      },
      {
        name: 'LMC', pos: [4, 3, 4], size: 1.6, color: 0xcceeff,
        info: 'Büyük Macellan Bulutu. Samanyolu\'nun uydu galaksisi, 163.000 ışık yılı uzaklıkta.',
        sub: '163 bin ışık yılı',
      },
      {
        name: 'SMC', pos: [6, -2, 2], size: 1.2, color: 0xcceeff,
        info: 'Küçük Macellan Bulutu. 200.000 ışık yılı uzaklıkta.',
        sub: '200 bin ışık yılı',
      },
      {
        name: 'CENTAURUS A', pos: [-30, -4, 22], size: 1.8, color: 0xffaa88,
        info: 'Aktif galaktik çekirdek barındıran eliptik galaksi. 12 milyon ışık yılı.',
        sub: '12 milyon ışık yılı',
      },
      {
        name: 'SOMBRERO (M104)', pos: [26, 6, -18], size: 1.8, color: 0xffeecc,
        info: 'Şapka silüetli sarmal galaksi. 31 milyon ışık yılı.',
        sub: '31 milyon ışık yılı',
      },
      {
        name: 'WHIRLPOOL (M51)', pos: [36, -3, 30], size: 2.0, color: 0xaaddff,
        info: 'Etkileşen sarmal galaksi çifti. 23 milyon ışık yılı.',
        sub: '23 milyon ışık yılı',
      },
      {
        name: 'VIRGO KÜMESİ', pos: [-50, 0, -44], size: 3.5, color: 0xff99cc,
        info: '2000+ galaksi içeren küme. Merkezi 54 milyon ışık yılı uzaklıkta.',
        sub: '54 milyon ışık yılı',
      },
      {
        name: 'COMA KÜMESİ', pos: [60, 4, 50], size: 4, color: 0xff99cc,
        info: '1000+ galaksi. 320 milyon ışık yılı uzaklıkta.',
        sub: '320 milyon ışık yılı',
      },
      {
        name: 'FORNAX KÜMESİ', pos: [-66, -2, 56], size: 3, color: 0xff99cc,
        info: 'Güney yarımkürede büyük küme. 62 milyon ışık yılı.',
        sub: '62 milyon ışık yılı',
      },
      {
        name: 'BÜYÜK ÇEKİCİ', pos: [-90, 0, -80], size: 5, color: 0xff7722,
        info: 'Yerel Evrenin kütleçekim merkezi. 250 milyon ışık yılı uzaklıkta.',
        sub: '250 milyon ışık yılı',
      },
    ];

    for (const g of galaxies) {
      const group = new THREE.Group();
      group.position.set(...g.pos);
      group.userData.pickable = true;
      group.userData.kind = 'galaxy';
      group.userData.info = {
        name: g.name,
        subtitle: 'Galaksi',
        stats: { 'Uzaklık': g.sub || '—' },
        desc: g.info,
      };
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(g.size, 20, 14),
        new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.9 })
      );
      body.scale.set(1, 0.35, 1);
      group.add(body);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(g.size * 2.4, 16, 10),
        new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      group.add(halo);
      const label = createLabel(g.name, g.size * 2.8);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }

    const voids = [
      { pos: [30, 3, 60] }, { pos: [-60, -3, -15] }, { pos: [15, -5, -70] },
    ];
    for (const v of voids) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(8, 8.4, 48),
        new THREE.MeshBasicMaterial({ color: 0x4400aa, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
      );
      ring.position.set(...v.pos);
      ring.rotation.x = Math.PI / 2;
      this.root.add(ring);
    }

    this._addFilaments();
  }

  _addFilaments() {
    const positions = [];
    const nodeCount = 40;
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push(new THREE.Vector3(
        (Math.random() - 0.5) * 160,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 160
      ));
    }
    for (let i = 0; i < nodes.length; i++) {
      const dists = [];
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        dists.push({ j, d: nodes[i].distanceTo(nodes[j]) });
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(2, dists.length); k++) {
        if (dists[k].d < 50) {
          positions.push(nodes[i].x, nodes[i].y, nodes[i].z);
          positions.push(nodes[dists[k].j].x, nodes[dists[k].j].y, nodes[dists[k].j].z);
        }
      }
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x4466aa, transparent: true, opacity: 0.35 });
    this.root.add(new THREE.LineSegments(geom, mat));
  }

  update(daysSinceJ2000, dt) {
    this.time += dt;
    this.root.rotation.y += dt * 0.002;
    if (this.milkyMarker) {
      const t = this.time;
      this.milkyMarker.children[2].scale.setScalar(1 + Math.sin(t * 1.5) * 0.15);
    }
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
