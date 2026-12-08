import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class UniverseMapMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'universe-map';
    this.root.visible = false;
    this.pickables = [];
  }

  build() {
    this.scene.add(this.root);

    const nodes = [];
    for (let i = 0; i < 120; i++) {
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
      const mat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const m = new THREE.Mesh(nodeGeom, mat);
      m.position.copy(p);
      this.root.add(m);
    }

    this._addBoundary();
    this._addLabels();
    this._addQuasars();
  }

  _addBoundary() {
    const boundaryGeom = new THREE.SphereGeometry(500, 48, 32);
    const boundaryMat = new THREE.MeshBasicMaterial({
      color: 0x6600aa,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    this.root.add(new THREE.Mesh(boundaryGeom, boundaryMat));

    const label = createLabel('GÖZLEMLENEBİLİR EVREN SINIRI', 520);
    this.root.add(label);
  }

  _addLabels() {
    const regions = [
      { pos: [300, 300, 300], text: 'LANIAKEA SÜPERKÜMESİ' },
      { pos: [-400, -100, -200], text: 'KOZMİK AĞ' },
      { pos: [0, -400, 200], text: 'BÜYÜK BOŞLUK' },
      { pos: [200, 200, -400], text: 'FİLAMENT' },
    ];
    for (const r of regions) {
      const group = new THREE.Group();
      group.position.set(...r.pos);
      const label = createLabel(r.text, 0);
      group.add(label);
      this.root.add(group);
    }
  }

  _addQuasars() {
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
        new THREE.MeshBasicMaterial({
          color: 0xff00ff,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      group.add(halo);
      const label = createLabel(q.name, 8);
      group.add(label);
      this.root.add(group);
      this.pickables.push(group);
    }
  }

  update(daysSinceJ2000, dt) {
    this.root.rotation.y += dt * 0.002;
  }

  toggleGravity() {
    return false;
  }

  setVisible(v) {
    this.root.visible = v;
  }

  reset() {}
}
