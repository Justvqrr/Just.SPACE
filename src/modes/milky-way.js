import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class MilkyWayMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'milky-way';
    this.root.visible = false;
    this.pickables = [];
    this.labels = [];
    this.ready = false;
  }

  build() {
    this.scene.add(this.root);

    const solarMarker = new THREE.Group();
    solarMarker.userData.pickable = true;
    solarMarker.userData.kind = 'solar-system-locator';
    solarMarker.userData.info = {
      name: 'GÜNEŞ SİSTEMİMİZ',
      subtitle: 'Bizim Evimiz',
      stats: {
        'Yıldız': 'Güneş (G2V)',
        'Galaktik Konum': 'Orion Kolu',
        'Merkez Uzaklığı': '26.000 ışık yılı',
      },
      desc: 'Samanyolu\'nun 100 milyar yıldızından sadece biri. Orion kolu içinde, galaktik merkezden 26.000 ışık yılı uzaklıkta.',
    };
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(8, 32, 20),
      new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    solarMarker.add(halo);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffcc55 })
    );
    solarMarker.add(core);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6, 6.6, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = Math.PI / 2;
    solarMarker.add(ring);
    const label = createLabel('GÜNEŞ SİSTEMİMİZ', 10);
    solarMarker.add(label);
    this.labels.push(label);

    this.solarMarker = solarMarker;
    this.root.add(solarMarker);
    this.pickables.push(solarMarker);

    const count = 80000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const armIndex = i % 4;
      const armAngleOffset = (armIndex / 4) * Math.PI * 2;
      const t = Math.pow(Math.random(), 0.6);
      const r = t * 400 + 20;
      const armSpread = (1 - t) * 25 + 8;
      const angleJitter = (Math.random() - 0.5) * armSpread / Math.max(20, r) * 3;
      const angle = armAngleOffset + t * Math.PI * 3.5 + angleJitter;
      const x = Math.cos(angle) * r + (Math.random() - 0.5) * armSpread;
      const z = Math.sin(angle) * r + (Math.random() - 0.5) * armSpread;
      const y = (Math.random() - 0.5) * (30 - t * 22);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const temp = Math.random();
      if (temp < 0.55) color.setHSL(0.08, 0.7, 0.75);
      else if (temp < 0.85) color.setHSL(0.6, 0.6, 0.7);
      else color.setHSL(0.95, 0.7, 0.65);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      sizes[i] = Math.random() < 0.05 ? 3 : 1 + Math.random();
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 1.3, vertexColors: true, transparent: true, opacity: 0.85,
      sizeAttenuation: true, depthWrite: false,
    });
    this.starPoints = new THREE.Points(geom, mat);
    this.root.add(this.starPoints);

    const systems = [
      { name: 'TRAPPIST-1', pos: [-150, 8, -80], planets: 7, info: 'Kırmızı cüce etrafında 7 Dünya boyutunda gezegen' },
      { name: 'PROXIMA CENTAURI', pos: [-100, -12, 120], planets: 2, info: 'Güneş\'e en yakın yıldız (4.24 ışık yılı). Proxima b yaşanabilir bölgede.' },
      { name: 'KEPLER-452', pos: [220, 15, -100], planets: 1, info: 'Dünya 2.0 olarak anılan gezegen sistemi' },
      { name: 'KEPLER-186', pos: [-60, -8, -200], planets: 5, info: '5 gezegenli kırmızı cüce sistemi' },
      { name: 'TOI-700', pos: [150, 10, 180], planets: 4, info: 'Yaşanabilir bölgede Dünya boyutunda gezegen' },
      { name: '55 CANCRI', pos: [-200, 12, 40], planets: 5, info: 'Elmas gezegen barındıran sistem' },
    ];

    for (const sys of systems) {
      const group = new THREE.Group();
      group.position.set(...sys.pos);
      group.userData.pickable = true;
      group.userData.kind = 'exoplanet-system';
      group.userData.info = {
        name: sys.name,
        subtitle: 'Ötegezegen Sistemi',
        stats: { 'Gezegen Sayısı': sys.planets.toString() },
        desc: sys.info,
      };
      const star = new THREE.Mesh(
        new THREE.SphereGeometry(2.5, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xff8844 })
      );
      group.add(star);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(4, 4.5, 48),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      const label = createLabel(sys.name, 5);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }

    const regions = [
      { pos: [-350, 0, 300], text: 'KEŞFEDİLMEDİ' },
      { pos: [400, 0, -280], text: 'YAKINDA' },
      { pos: [0, 0, 500], text: 'GÖZLEM BEKLİYOR' },
      { pos: [-500, 0, -400], text: 'VERİ YOK' },
    ];
    for (const r of regions) {
      const group = new THREE.Group();
      group.position.set(...r.pos);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(8, 8.5, 48),
        new THREE.MeshBasicMaterial({ color: 0x6600aa, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      const label = createLabel(r.text, 0);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
    }

    this.ready = true;
  }

  update(daysSinceJ2000, dt) {
    if (this.starPoints) this.starPoints.rotation.y += dt * 0.008;
    if (this.solarMarker && this.solarMarker.userData.pickable) {
      const t = performance.now() * 0.001;
      const s = 1 + Math.sin(t * 1.5) * 0.1;
      this.solarMarker.children[2].scale.setScalar(s);
    }
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
