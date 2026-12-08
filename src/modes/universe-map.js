import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class UniverseMapMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'universe-map';
    this.root.visible = false;
    this.root.scale.setScalar(12);
    this.pickables = [];
    this.labels = [];
    this.time = 0;
  }

  build() {
    this.scene.add(this.root);

    const bigBang = new THREE.Group();
    bigBang.userData.pickable = true;
    bigBang.userData.kind = 'big-bang';
    bigBang.userData.info = {
      name: 'BIG BANG',
      subtitle: 'Büyük Patlama',
      stats: {
        'Yaş': '13,8 milyar yıl',
        'Sıcaklık (başlangıç)': '10³² °C',
        'Çap (bugün)': '93 milyar ışık yılı',
      },
      desc: 'Evrenin başlangıcı. Tüm madde ve enerji tek bir noktadaydı. Genişleme hâlâ sürüyor.',
    };
    const singularity = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    bigBang.add(singularity);
    const bangGlow1 = new THREE.Mesh(
      new THREE.SphereGeometry(4, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffcc55, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    bigBang.add(bangGlow1);
    const bangGlow2 = new THREE.Mesh(
      new THREE.SphereGeometry(8, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xff8833, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    bigBang.add(bangGlow2);
    const bangLabel = createLabel('BIG BANG', 12);
    bigBang.add(bangLabel);
    this.labels.push(bangLabel);
    bigBang.userData.glow1 = bangGlow1;
    bigBang.userData.glow2 = bangGlow2;
    this.root.add(bigBang);
    this.pickables.push(bigBang);
    this.bigBang = bigBang;

    const laniakeaMarker = new THREE.Group();
    laniakeaMarker.position.set(10, 3, 8);
    laniakeaMarker.userData.pickable = true;
    laniakeaMarker.userData.kind = 'laniakea-locator';
    laniakeaMarker.userData.info = {
      name: 'LANIAKEA',
      subtitle: 'Süperküme',
      stats: {
        'Çap': '520 milyon ışık yılı',
        'Galaksi Sayısı': '~100.000',
        'Merkez': 'Büyük Çekici',
      },
      desc: 'Samanyolu\'nun da içinde bulunduğu dev süperküme. 2014\'te keşfedildi.',
    };
    const lHalo = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xa060ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    laniakeaMarker.add(lHalo);
    const lCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.8, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xcc99ff })
    );
    laniakeaMarker.add(lCore);
    const lLabel = createLabel('LANIAKEA', 4);
    laniakeaMarker.add(lLabel);
    this.labels.push(lLabel);
    this.root.add(laniakeaMarker);
    this.pickables.push(laniakeaMarker);

    this._buildCosmicWeb();
    this._buildQuasars();
    this._buildBoundary();
  }

  _buildCosmicWeb() {
    const nodes = [];
    const nodeCount = 200;
    for (let i = 0; i < nodeCount; i++) {
      const r = Math.random() * 200 + 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      nodes.push(new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.7,
        r * Math.sin(phi) * Math.sin(theta)
      ));
    }

    const positions = [];
    for (let i = 0; i < nodes.length; i++) {
      const dists = [];
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        dists.push({ j, d: nodes[i].distanceTo(nodes[j]) });
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(3, dists.length); k++) {
        if (dists[k].d < 40) {
          positions.push(nodes[i].x, nodes[i].y, nodes[i].z);
          positions.push(nodes[dists[k].j].x, nodes[dists[k].j].y, nodes[dists[k].j].z);
        }
      }
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x8855cc, transparent: true, opacity: 0.22 });
    this.root.add(new THREE.LineSegments(geom, mat));

    const nodeGeom = new THREE.SphereGeometry(0.4, 8, 6);
    for (const p of nodes) {
      const isBright = Math.random() < 0.15;
      const mat = new THREE.MeshBasicMaterial({
        color: isBright ? 0xffdd88 : 0x88aaff,
        transparent: true,
        opacity: isBright ? 0.9 : 0.5,
      });
      const m = new THREE.Mesh(nodeGeom, mat);
      m.position.copy(p);
      if (isBright) m.scale.setScalar(2);
      this.root.add(m);
    }
  }

  _buildQuasars() {
    const quasars = [
      { name: 'TON 618', pos: [-70, 40, -60], info: '660 milyar Güneş kütlesi kara delik. Evrenin bilinen en büyük kara deliklerinden biri.' },
      { name: '3C 273', pos: [80, -50, 50], info: 'İlk keşfedilen kuazar. 2,4 milyar ışık yılı uzaklıkta.' },
      { name: 'J0313-1806', pos: [-60, 55, 55], info: 'Bilinen en uzak kuazar. 13 milyar ışık yılı uzaklıkta, evrenin ilk zamanlarından.' },
      { name: 'APM 08279+5255', pos: [70, 30, -70], info: 'Su buharı barındıran dev kuazar. Evrendeki en büyük su rezervi.' },
    ];
    for (const q of quasars) {
      const group = new THREE.Group();
      group.position.set(...q.pos);
      group.userData.pickable = true;
      group.userData.kind = 'quasar';
      group.userData.info = {
        name: q.name,
        subtitle: 'Kuazar',
        stats: { 'Tür': 'Aktif Galaktik Çekirdek' },
        desc: q.info,
      };
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 14, 10),
        new THREE.MeshBasicMaterial({ color: 0xff00ff })
      );
      group.add(body);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(2.5, 14, 10),
        new THREE.MeshBasicMaterial({ color: 0xff00ff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      group.add(halo);
      const label = createLabel(q.name, 3);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }
  }

  _buildBoundary() {
    const boundaryGeom = new THREE.SphereGeometry(210, 40, 24);
    const boundaryMat = new THREE.MeshBasicMaterial({
      color: 0x6600aa,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    this.root.add(new THREE.Mesh(boundaryGeom, boundaryMat));
    const boundaryLabel = createLabel('GÖZLEMLENEBİLİR EVREN SINIRI', 220);
    this.root.add(boundaryLabel);
    this.labels.push(boundaryLabel);

    const cmbGeom = new THREE.SphereGeometry(230, 32, 20);
    const cmbMat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      wireframe: true,
      transparent: true,
      opacity: 0.04,
    });
    this.root.add(new THREE.Mesh(cmbGeom, cmbMat));
  }

  update(daysSinceJ2000, dt) {
    this.time += dt;
    this.root.rotation.y += dt * 0.0015;
    if (this.bigBang) {
      const t = this.time;
      if (this.bigBang.userData.glow1) {
        this.bigBang.userData.glow1.scale.setScalar(1 + Math.sin(t * 0.6) * 0.1);
      }
      if (this.bigBang.userData.glow2) {
        this.bigBang.userData.glow2.scale.setScalar(1 + Math.sin(t * 0.4 + 1) * 0.15);
      }
    }
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
