import * as THREE from 'three';
import { createLabel } from '../ui/labels.js';

export class MilkyWayMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'milky-way';
    this.root.visible = false;
    this.root.scale.setScalar(3);
    this.pickables = [];
    this.labels = [];
    this.time = 0;
  }

  build() {
    this.scene.add(this.root);

    const sgrA = new THREE.Group();
    sgrA.userData.pickable = true;
    sgrA.userData.kind = 'black-hole';
    sgrA.userData.info = {
      name: 'SAGITTARIUS A*',
      subtitle: 'Süper Kütleli Kara Delik',
      stats: {
        'Kütle': '4,3 milyon × Güneş',
        'Tip': 'Süper kütleli kara delik',
        'Uzaklık': '26.000 ışık yılı',
        'Keşif': '1974',
      },
      desc: 'Samanyolu\'nun merkezindeki süper kütleli kara delik. Olay ufku yaklaşık 24 milyon km çapında.',
    };
    const eventHorizon = new THREE.Mesh(
      new THREE.SphereGeometry(6, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    sgrA.add(eventHorizon);
    const accretionGlow = new THREE.Mesh(
      new THREE.TorusGeometry(10, 3, 16, 64),
      new THREE.MeshBasicMaterial({
        color: 0xff8833,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    accretionGlow.rotation.x = Math.PI / 2;
    sgrA.add(accretionGlow);
    const outerHalo = new THREE.Mesh(
      new THREE.SphereGeometry(25, 32, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffaa55,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sgrA.add(outerHalo);
    const sgrLabel = createLabel('SAGITTARIUS A*', 30);
    sgrA.add(sgrLabel);
    this.labels.push(sgrLabel);
    sgrA.userData.halo = outerHalo;
    sgrA.userData.torus = accretionGlow;
    this.root.add(sgrA);
    this.pickables.push(sgrA);
    this.sgrA = sgrA;

    const solarMarker = new THREE.Group();
    solarMarker.position.set(180, 5, 60);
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
      desc: 'Samanyolu\'nun 100 milyar yıldızından biri. Orion kolu içinde, galaktik merkezden 26.000 ışık yılı uzaklıkta.',
    };
    const solarHalo = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 20, 14),
      new THREE.MeshBasicMaterial({
        color: 0xffaa33,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    solarMarker.add(solarHalo);
    const solarCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffdd88 })
    );
    solarMarker.add(solarCore);
    const solarRing = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 3.3, 40),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    solarRing.rotation.x = Math.PI / 2;
    solarMarker.add(solarRing);
    const solarLabel = createLabel('GÜNEŞ SİSTEMİMİZ', 4.5);
    solarMarker.add(solarLabel);
    this.labels.push(solarLabel);
    this.root.add(solarMarker);
    this.pickables.push(solarMarker);
    this.solarMarker = solarMarker;

    this._buildGalaxyStars();
    this._buildExoplanetSystems();
    this._buildUndiscoveredRegions();
  }

  _buildGalaxyStars() {
    const count = 140000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const armIndex = i % 2;
      const armAngleOffset = armIndex * Math.PI;
      const t = Math.pow(Math.random(), 0.65);
      const r = t * 340 + 12;

      const barInfluence = Math.max(0, 1 - r / 80);
      let angle;
      if (barInfluence > 0.4) {
        angle = Math.atan2(Math.random() - 0.5, Math.random() - 0.5) * 0.6;
      } else {
        angle = armAngleOffset + t * Math.PI * 2.6;
        const jitter = (Math.random() - 0.5) * 0.35;
        angle += jitter;
      }

      const armSpread = (1 - t) * 18 + 4;
      const spreadX = (Math.random() - 0.5) * armSpread;
      const spreadZ = (Math.random() - 0.5) * armSpread;

      const x = Math.cos(angle) * r + spreadX;
      const z = Math.sin(angle) * r + spreadZ;
      const y = (Math.random() - 0.5) * (25 - t * 20) * (barInfluence > 0.4 ? 1.8 : 1);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const isDust = Math.random() < 0.12;
      if (isDust) {
        color.setHex(0x664433);
      } else {
        const temp = Math.random();
        if (temp < 0.15) color.setHSL(0.62, 0.85, 0.85);
        else if (temp < 0.55) color.setHSL(0.13, 0.55, 0.75);
        else if (temp < 0.85) color.setHSL(0.09, 0.55, 0.55);
        else color.setHSL(0.04, 0.7, 0.45);
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
    });
    this.starPoints = new THREE.Points(geom, mat);
    this.root.add(this.starPoints);

    const haloPositions = new Float32Array(3000 * 3);
    for (let i = 0; i < 3000; i++) {
      const r = Math.random() * 450 + 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      haloPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      haloPositions[i * 3 + 1] = r * Math.cos(phi) * 0.35;
      haloPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const haloGeom = new THREE.BufferGeometry();
    haloGeom.setAttribute('position', new THREE.BufferAttribute(haloPositions, 3));
    const haloMat = new THREE.PointsMaterial({
      size: 0.8, color: 0xffddaa, transparent: true, opacity: 0.25,
      sizeAttenuation: true, depthWrite: false,
    });
    this.root.add(new THREE.Points(haloGeom, haloMat));
  }

  _buildExoplanetSystems() {
    const systems = [
      { name: 'TRAPPIST-1', pos: [-80, 3, -40], planets: 7, info: 'Kırmızı cüce etrafında 7 Dünya boyutunda gezegen. 40 ışık yılı uzaklıkta.' },
      { name: 'PROXIMA CENTAURI', pos: [-50, -5, 60], planets: 2, info: 'Güneş\'e en yakın yıldız (4.24 ışık yılı). Proxima b yaşanabilir bölgede.' },
      { name: 'KEPLER-452', pos: [110, 6, -50], planets: 1, info: 'Dünya 2.0 olarak anılan gezegen sistemi. 1400 ışık yılı uzaklıkta.' },
      { name: 'KEPLER-186', pos: [-30, -4, -100], planets: 5, info: '5 gezegenli kırmızı cüce sistemi.' },
      { name: 'TOI-700', pos: [75, 5, 90], planets: 4, info: 'Yaşanabilir bölgede Dünya boyutunda gezegen barındırıyor.' },
      { name: '55 CANCRI', pos: [-100, 6, 20], planets: 5, info: 'Elmas gezegen barındırdığı düşünülen sistem. 41 ışık yılı uzaklıkta.' },
      { name: 'HD 189733', pos: [55, -2, -70], planets: 2, info: 'Sıcak Jüpiter barındıran yakın sistem.' },
      { name: 'WASP-12', pos: [130, 8, 40], planets: 1, info: 'Yıldızı tarafından yutulmakta olan gezegen.' },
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
        new THREE.SphereGeometry(0.9, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xff8844 })
      );
      group.add(star);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2, 2.3, 32),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      const label = createLabel(sys.name, 3);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
      this.pickables.push(group);
    }
  }

  _buildUndiscoveredRegions() {
    const regions = [
      { pos: [-200, 0, 200], text: 'KEŞFEDİLMEDİ' },
      { pos: [280, 0, -180], text: 'GÖZLEM BEKLİYOR' },
      { pos: [0, 0, 300], text: 'VERİ YOK' },
      { pos: [-350, 0, -250], text: 'YAKINDA' },
    ];
    for (const r of regions) {
      const group = new THREE.Group();
      group.position.set(...r.pos);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(6, 6.4, 48),
        new THREE.MeshBasicMaterial({ color: 0x6600aa, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      const label = createLabel(r.text, 0);
      group.add(label);
      this.labels.push(label);
      this.root.add(group);
    }
  }

  update(daysSinceJ2000, dt) {
    this.time += dt;
    if (this.starPoints) this.starPoints.rotation.y += dt * 0.004;
    if (this.sgrA) {
      const t = this.time;
      if (this.sgrA.userData.halo) {
        this.sgrA.userData.halo.scale.setScalar(1 + Math.sin(t * 0.8) * 0.05);
      }
      if (this.sgrA.userData.torus) {
        this.sgrA.userData.torus.rotation.z += dt * 0.15;
      }
    }
    if (this.solarMarker) {
      const t = this.time;
      this.solarMarker.children[2].scale.setScalar(1 + Math.sin(t * 2) * 0.12);
    }
  }

  toggleGravity() { return false; }
  setVisible(v) { this.root.visible = v; }
  reset() {}
}
