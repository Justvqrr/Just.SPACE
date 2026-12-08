import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class MilkyWayMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'milky-way';
    this.root.visible = false;
    this.pickables = [];
  }

  build() {
    this.scene.add(this.root);

    const coreGeom = new THREE.SphereGeometry(15, 32, 16);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffe0a0 });
    const core = new THREE.Mesh(coreGeom, coreMat);
    this.root.add(core);

    const haloGeom = new THREE.SphereGeometry(28, 24, 12);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffcc66,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.root.add(new THREE.Mesh(haloGeom, haloMat));

    const count = 60000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const armIndex = i % 4;
      const armAngleOffset = (armIndex / 4) * Math.PI * 2;
      const t = Math.pow(Math.random(), 0.7);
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
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
    });
    this.starPoints = new THREE.Points(geom, mat);
    this.root.add(this.starPoints);

    this._addSunPosition();
    this._addExoplanetSystems();
    this._addUndiscoveredMarkers();
  }

  _addSunPosition() {
    const sunPos = new THREE.Vector3(180, 5, 60);
    const markerGeom = new THREE.SphereGeometry(1.5, 16, 12);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffaa33 });
    const marker = new THREE.Mesh(markerGeom, markerMat);
    marker.position.copy(sunPos);
    marker.userData.pickable = true;
    marker.userData.kind = 'star';
    marker.userData.info = {
      name: 'GÜNEŞ',
      subtitle: 'Bizim Yıldızımız',
      stats: {
        'Galaktik Konum': 'Orion Kolu',
        'Merkez Uzaklığı': '26.000 ışık yılı',
        'Galaktik Yıl': '230 milyon yıl',
      },
      desc: 'Samanyolu\'nun 100 milyar yıldızından biri. Orion Kolu\'nun iç kısmında, merkezden 26.000 ışık yılı uzaklıkta.',
    };
    this.root.add(marker);
    this.pickables.push(marker);

    const label = createLabel('GÜNEŞ', 3);
    marker.add(label);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3, 3.5, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    );
    ring.rotation.x = Math.PI / 2;
    marker.add(ring);
  }

  _addExoplanetSystems() {
    const systems = [
      { name: 'TRAPPIST-1', pos: [-150, 8, -80], planets: 7, info: 'Kırmızı cüce etrafında 7 Dünya boyutunda gezegen' },
      { name: 'Proxima Centauri', pos: [-100, -12, 120], planets: 2, info: 'Güneş\'e en yakın yıldız (4.24 ışık yılı)' },
      { name: 'Kepler-452', pos: [220, 15, -100], planets: 1, info: 'Dünya 2.0 olarak anılan gezegen sistemi' },
      { name: 'Kepler-186', pos: [-60, -8, -200], planets: 5, info: '5 gezegenli kırmızı cüce sistemi' },
      { name: 'TOI-700', pos: [150, 10, 180], planets: 4, info: 'Yaşanabilir bölgede Dünya boyutunda gezegen' },
      { name: '55 Cancri', pos: [-200, 12, 40], planets: 5, info: 'Elmas gezegen barındıran sistem' },
    ];

    for (const sys of systems) {
      const group = new THREE.Group();
      group.position.set(...sys.pos);
      group.userData.pickable = true;
      group.userData.kind = 'exoplanet-system';
      group.userData.info = {
        name: sys.name,
        subtitle: 'Ötegezegen Sistemi',
        stats: {
          'Gezegen Sayısı': sys.planets.toString(),
        },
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

      this.root.add(group);
      this.pickables.push(group);
    }
  }

  _addUndiscoveredMarkers() {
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
      this.root.add(group);
    }
  }

  update(daysSinceJ2000, dt) {
    if (this.starPoints) this.starPoints.rotation.y += dt * 0.008;
  }

  toggleGravity() {
    return false;
  }

  setVisible(v) {
    this.root.visible = v;
  }

  reset() {}
}
