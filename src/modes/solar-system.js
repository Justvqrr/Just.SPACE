import * as THREE from 'three';
import { createSun, updateSun } from '../bodies/sun.js';
import { createPlanet, updatePlanetPosition, createMoon } from '../bodies/planet.js';
import { createOrbitLine } from '../bodies/orbit.js';
import { attachGravityGrid, setGravityVisible } from '../bodies/gravity-grid.js';
import { createComet, updateCometTail } from '../bodies/comet.js';
import { createSpacecraft, updateSpacecraft } from '../bodies/spacecraft.js';
import { createLagrangePoints, updateLagrangePoints } from '../bodies/lagrange.js';
import { createHabitableZone } from '../bodies/habitable-zone.js';
import { createInteriorView, updateInterior, disposeInterior } from '../bodies/planet-interior.js';
import { createLabel } from '../ui/labels.js';
import { PLANETS, DWARF_PLANETS, ASTEROID_BELT, KUIPER_BELT } from '../data/planets.js';
import { COMETS } from '../data/comets.js';
import { SPACECRAFT } from '../data/spacecraft.js';
import { MOON_DATA, CONFIG } from '../config.js';

export class SolarSystemMode {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'solar-system';
    this.pickables = [];
    this.planetGroups = [];
    this.moonSystems = [];
    this.comets = [];
    this.spacecraft = [];
    this.labels = [];
    this.orbits = [];
    this.gravityVisible = false;
    this.sun = null;
    this.asteroidBelt = null;
    this.kuiperBelt = null;
    this.lagrangeGroup = null;
    this.earthGroup = null;
    this.asteroidDummy = new THREE.Object3D();
    this.currentInterior = null;
    this.interiorTargetPlanet = null;
    this.interiorJustOpened = false;
  }

  build() {
    this.scene.add(this.root);
    this._buildSun();
    this._buildPlanets();
    this._buildDwarfPlanets();
    this._buildAsteroidBelt();
    this._buildKuiperBelt();
    this._buildHabitableZone();
    this._buildComets();
    this._buildSpacecraft();
    this._buildLagrangePoints();
  }

  _buildSun() {
    this.sun = createSun();
    this.sun.position.set(0, 0, 0);
    this.root.add(this.sun);
    this.pickables.push(this.sun);
    const label = createLabel('GÜNEŞ', CONFIG.SUN_RADIUS + 1.5);
    this.sun.add(label);
    this.labels.push(label);
    const grid = attachGravityGrid(this.sun, 333000);
    this.root.add(grid);
  }

  _buildPlanets() { for (const p of PLANETS) this._spawnBody(p, false); }
  _buildDwarfPlanets() { for (const p of DWARF_PLANETS) this._spawnBody(p, true); }

  _spawnBody(p, isDwarf) {
    const { group, mesh, displayRadius } = createPlanet(p, isDwarf);
    this.root.add(group);

    const orbit = createOrbitLine(p, {
      color: isDwarf ? 0x8866aa : CONFIG.COLOR_ORBIT,
      opacity: isDwarf ? 0.35 : 0.55,
    });
    this.root.add(orbit);
    this.orbits.push(orbit);

    const label = createLabel(p.name, displayRadius + 0.6);
    mesh.add(label);
    this.labels.push(label);

    const grid = attachGravityGrid(group, p.mass);
    this.root.add(grid);

    this.pickables.push(mesh);
    this.planetGroups.push({ group, data: p, isDwarf, orbit });

    if (p.id === 'earth') this.earthGroup = group;

    if (MOON_DATA[p.id]) {
      const moonSystem = { planetGroup: group, moons: [] };
      for (const m of MOON_DATA[p.id]) {
        const moonInfo = createMoon(m, displayRadius);
        const moonWrap = new THREE.Group();
        moonWrap.add(moonInfo.mesh);
        moonInfo.mesh.position.x = moonInfo.orbitRadius;
        const moonOrbitGeom = new THREE.RingGeometry(moonInfo.orbitRadius - 0.005, moonInfo.orbitRadius + 0.005, 64);
        const moonOrbitMat = new THREE.MeshBasicMaterial({
          color: 0x445566, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false,
        });
        const moonOrbitMesh = new THREE.Mesh(moonOrbitGeom, moonOrbitMat);
        moonOrbitMesh.rotation.x = -Math.PI / 2;
        moonOrbitMesh.position.y = 0.02;
        moonWrap.add(moonOrbitMesh);
        group.add(moonWrap);
        moonSystem.moons.push({ wrap: moonWrap, info: moonInfo, phase: Math.random() * Math.PI * 2 });
      }
      this.moonSystems.push(moonSystem);
    }
  }

  _buildAsteroidBelt() {
    const count = CONFIG.ASTEROID_COUNT;
    const geom = new THREE.IcosahedronGeometry(0.08, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x887766, roughness: 1.0, metalness: 0.1, flatShading: true });
    const inst = new THREE.InstancedMesh(geom, mat, count);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.frustumCulled = false;
    const s = CONFIG.AU_TO_UNITS;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = (ASTEROID_BELT.innerRadius + Math.random() * (ASTEROID_BELT.outerRadius - ASTEROID_BELT.innerRadius)) * s;
      const y = (Math.random() - 0.5) * ASTEROID_BELT.thickness * s * 0.5;
      this.asteroidDummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this.asteroidDummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const sc = 0.3 + Math.random() * 1.5;
      this.asteroidDummy.scale.set(sc, sc, sc);
      this.asteroidDummy.updateMatrix();
      inst.setMatrixAt(i, this.asteroidDummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    this.root.add(inst);
    this.asteroidBelt = inst;
  }

  _buildKuiperBelt() {
    const count = CONFIG.KUIPER_COUNT;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();
    const s = CONFIG.AU_TO_UNITS;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = (KUIPER_BELT.innerRadius + Math.random() * (KUIPER_BELT.outerRadius - KUIPER_BELT.innerRadius)) * s;
      const y = (Math.random() - 0.5) * KUIPER_BELT.thickness * s * 0.5;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      const t = 0.4 + Math.random() * 0.6;
      color.setRGB(t * 0.7, t * 0.75, t * 0.85);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.6, vertexColors: true, transparent: true, opacity: 0.6, sizeAttenuation: true, depthWrite: false });
    const points = new THREE.Points(geom, mat);
    this.root.add(points);
    this.kuiperBelt = points;
  }

  _buildHabitableZone() { this.root.add(createHabitableZone()); }

  _buildComets() {
    for (const c of COMETS) {
      const { group, orbitLine } = createComet(c);
      this.root.add(group);
      this.root.add(orbitLine);
      this.pickables.push(group);
      const label = createLabel(c.name, 1.5);
      group.add(label);
      this.labels.push(label);
      this.comets.push({ group, data: c });
    }
  }

  _buildSpacecraft() {
    for (const s of SPACECRAFT) {
      const group = createSpacecraft(s);
      this.root.add(group);
      this.pickables.push(group);
      const label = createLabel(s.name, 1.2);
      group.add(label);
      this.labels.push(label);
      this.spacecraft.push({ group, data: s });
    }
  }

  _buildLagrangePoints() {
    this.lagrangeGroup = createLagrangePoints();
    this.root.add(this.lagrangeGroup);
    for (const { marker } of this.lagrangeGroup.userData.lagrangeMarkers) {
      this.pickables.push(marker);
      const label = createLabel(marker.userData.id, 1.2);
      marker.add(label);
      this.labels.push(label);
    }
  }

  enterInterior(planetMesh) {
    if (this.currentInterior) this.exitInterior();
    const planetData = planetMesh.userData.data;
    const worldPos = new THREE.Vector3();
    planetMesh.getWorldPosition(worldPos);
    const displayRadius = planetMesh.userData.displayRadius || 1;

    const interior = createInteriorView(planetData, displayRadius);
    interior.position.copy(worldPos);
    interior.scale.setScalar(0.05);
    this.root.add(interior);

    planetMesh.visible = false;
    planetMesh.userData.wasHiddenForInterior = true;

    const atmos = planetMesh.children.find(c => c.userData.isAtmosphere);
    if (atmos) atmos.visible = false;

    for (const lg of interior.userData.layerGroups) {
      this.pickables.push(lg.userData.mainMesh);
      this.pickables.push(lg.userData.cutMesh);
    }

    this.currentInterior = { group: interior, planetMesh, worldPos: worldPos.clone() };
    this.interiorTargetPlanet = planetMesh;
    this.interiorJustOpened = true;
    setTimeout(() => { this.interiorJustOpened = false; }, 800);
    return interior;
  }

  exitInterior() {
    if (!this.currentInterior) return;
    const g = this.currentInterior.group;
    const pMesh = this.currentInterior.planetMesh;
    this.root.remove(g);
    disposeInterior(g);
    if (pMesh && pMesh.userData.wasHiddenForInterior) {
      pMesh.visible = true;
      pMesh.userData.wasHiddenForInterior = false;
      const atmos = pMesh.children.find(c => c.userData.isAtmosphere);
      if (atmos) atmos.visible = true;
    }
    this.currentInterior = null;
    this.interiorTargetPlanet = null;
    this.refreshPickables();
  }

  refreshPickables() {
    this.pickables = this.pickables.filter(p => {
      if (p.userData && p.userData.kind === 'interior-layer') return false;
      return true;
    });
  }

  setOrbitsVisible(visible) {
    for (const o of this.orbits) o.visible = visible;
  }

  update(daysSinceJ2000, dt, elapsed) {
    updateSun(this.sun, elapsed);
    for (const p of this.planetGroups) {
      updatePlanetPosition(p.group, p.data, daysSinceJ2000);
      const grid = p.group.userData.gravityGrid;
      if (grid) grid.position.copy(p.group.position);
    }
    const sunGrid = this.sun.userData.gravityGrid;
    if (sunGrid) sunGrid.position.copy(this.sun.position);

    for (const sys of this.moonSystems) {
      for (const m of sys.moons) {
        m.wrap.rotation.y = (daysSinceJ2000 / m.info.period) * Math.PI * 2 + m.phase;
      }
    }
    if (this.asteroidBelt) this.asteroidBelt.rotation.y += dt * 0.02;
    if (this.kuiperBelt) this.kuiperBelt.rotation.y += dt * 0.003;

    for (const c of this.comets) {
      updatePlanetPosition(c.group, c.data, daysSinceJ2000);
      updateCometTail(c.group);
    }
    for (const s of this.spacecraft) {
      updateSpacecraft(s.group, s.data, daysSinceJ2000, dt);
    }
    if (this.lagrangeGroup && this.earthGroup) {
      updateLagrangePoints(this.lagrangeGroup, this.earthGroup.position);
    }

    if (this.currentInterior) {
      updateInterior(this.currentInterior.group, dt);
    }
  }

  toggleGravity() {
    this.gravityVisible = !this.gravityVisible;
    setGravityVisible(this.root, this.gravityVisible);
    return this.gravityVisible;
  }

  setGravity(on) {
    this.gravityVisible = on;
    setGravityVisible(this.root, on);
  }

  setVisible(v) { this.root.visible = v; }

  reset() {
    this.gravityVisible = false;
    setGravityVisible(this.root, false);
    this.exitInterior();
  }
}
