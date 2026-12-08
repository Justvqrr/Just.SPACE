import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class UniverseMapMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'universe-map';
    this.root.visible = false;
    this.pickables = [];
    this.labels = [];
  }

  build() {
    this.scene.add(this.root);

    const laniakeaMarker = new THREE.Group();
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
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(25, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xa060ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    laniakeaMarker.add(halo);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(5, 20, 12),
      new THREE.MeshBasicMaterial({ color: 0xcc99ff })
    );
    laniakeaMarker.add(core);
    const label = createLabel('LANIAKEA SÜPERKÜMESİ', 30);
    laniakeaMarker.add(label);
    this.labels.push(label);
    this.root.add(laniakeaMarker);
    this.pickables.push(laniakeaMarker);

    const nodes = [];
    for (let i = 0; i < 140; i++) {
      nodes.push(new THREE.Vector3(
        (Math.random() - 0.5) * 800,
        (Math.random() - 0.5) * 800,
        (Math.random() - 0.5) * 800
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
      for (let k = 0; k < Math.min(2, dists.length); k++) {
        if (dists[k].d < 200) {
          positions.push(nodes[i].x, nodes[i].y, nodes[i].z);
          positions.push(nodes[dists[k].j].x, nodes[dists[k].j].y, nodes[dists[k].j].z);
        }
      }
    }

    const filamentGeom = new THREE.BufferGeometry();
    filamentGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const filamentMat = new THREE.LineBasicMaterial({ color: 0xa060ff, transparent: true, opacity: 0.3 });
    this.root.add(new THREE.LineSegments(filamentGeom, filamentMat));

    const nodeGeom = new THREE.SphereGeometry(1.5, 12, 8);
    for (const p of nodes) {
      const m = new THREE.Mesh(nodeGeom, new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
      m.position.copy(p);
      this.root.add(m);
    }

    const boundaryGeom = new THREE.SphereGeometry(500, 48, 32);
    const boundaryMat = new THREE.MeshBasicMaterial({
      color: 0x6600aa, wireframe: true, transparent: true, opacity: 0.08,
    });
    this.root.add(new THREE.Mesh(boundaryGeom, boundaryMat));

    const boundaryLabel = createLabel('GÖZLEMLENEBİLİR EVREN SINIRI', 520);
    this.root.add(boundaryLabel);
    this.labels.push(boundaryLabel);

    const quasars = [
      { name: 'TON 618', pos: [-300, 200, -300], info: '660 milyar Güneş kütlesi kara delik' },
      { name: '3C 273', pos: [350, -250, 200], info: 'İlk keşfedilen kuazar' },
      { name: 'J0313-1806', pos: [-250, 250, 250], info: 'Bilinen en uzak kuazar' },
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
        new THREE.SphereGeometry(2.5, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xff00ff })
      );
      group.add(body);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(6, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xff00ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      group.add(halo);
      const label = createLabel(q.name, 8);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }
  }

  update(daysSinceJ2000, dt) {
    this.root.rotation.y += dt * 0.002;
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
