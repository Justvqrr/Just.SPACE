import * as THREE from 'three';
import { PLANET_INTERIORS } from '../data/planet-interiors.js';
import { generatePlanetTexture } from '../textures/planet-textures.js';

const CUT_START = 0;
const CUT_LENGTH = Math.PI * 1.5;

export function createInteriorView(planetData, baseRadius) {
  const data = PLANET_INTERIORS[planetData.id] || PLANET_INTERIORS.earth;
  const group = new THREE.Group();
  group.userData.isInterior = true;
  group.userData.planetData = planetData;
  group.userData.planetId = planetData.id;
  group.userData.layers = data.layers;
  group.userData.layerGroups = [];
  group.userData.scaleProgress = 0;
  group.userData.separation = 0;
  group.userData.targetSeparation = 0;
  group.userData.cutOffset = 0;
  group.userData.targetCutOffset = 0;
  group.userData.closing = false;

  const surfaceTex = generatePlanetTexture(planetData.id, planetData.color, 512);

  for (let i = 0; i < data.layers.length; i++) {
    const layer = data.layers[i];
    const r = baseRadius * layer.radius;
    const layerGroup = new THREE.Group();
    layerGroup.userData.layerIndex = i;
    layerGroup.userData.layer = layer;
    layerGroup.userData.baseRadius = r;

    const mainGeom = new THREE.SphereGeometry(r, 48, 32, CUT_START, CUT_LENGTH);
    const mainMat = new THREE.MeshStandardMaterial({
      color: i === 0 ? 0xffffff : layer.color,
      roughness: 0.85,
      metalness: 0.05,
      side: THREE.DoubleSide,
      emissive: 0x000000,
      flatShading: false,
    });
    if (i === 0) mainMat.map = surfaceTex;
    const mainMesh = new THREE.Mesh(mainGeom, mainMat);
    mainMesh.userData.pickable = true;
    mainMesh.userData.kind = 'interior-layer';
    mainMesh.userData.layerData = {
      name: layer.name,
      subtitle: `İç Katman // ${planetData.name}`,
      stats: {
        'Sıcaklık': layer.temp,
        'Bileşim': layer.composition,
        'Yarıçap': `${(layer.radius * 100).toFixed(0)}% (göreli)`,
      },
      desc: layer.desc,
    };
    layerGroup.add(mainMesh);

    const cutGeom = new THREE.SphereGeometry(r, 24, 20, CUT_START + CUT_LENGTH, Math.PI * 0.5);
    const cutMat = mainMat.clone();
    if (i === 0 && surfaceTex) cutMat.map = surfaceTex;
    const cutMesh = new THREE.Mesh(cutGeom, cutMat);
    cutMesh.userData.isCutPiece = true;
    cutMesh.userData.pickable = true;
    cutMesh.userData.kind = 'interior-layer';
    cutMesh.userData.layerData = mainMesh.userData.layerData;
    layerGroup.add(cutMesh);

    layerGroup.userData.mainMesh = mainMesh;
    layerGroup.userData.cutMesh = cutMesh;

    group.add(layerGroup);
    group.userData.layerGroups.push(layerGroup);
  }

  return group;
}

export function updateInterior(group, dt) {
  if (!group || !group.userData.isInterior) return;

  const sp = group.userData.scaleProgress;
  if (sp < 1 && !group.userData.closing) {
    const ns = Math.min(1, sp + dt * 3.5);
    group.userData.scaleProgress = ns;
    const eased = 0.05 + (1 - Math.pow(1 - ns, 3)) * 0.95;
    group.scale.setScalar(eased);
    if (ns > 0.5) group.userData.targetSeparation = 1;
    if (ns > 0.7) group.userData.targetCutOffset = 1;
  } else if (group.userData.closing) {
    const ns = Math.max(0, sp - dt * 3);
    group.userData.scaleProgress = ns;
    const eased = 0.05 + (1 - Math.pow(1 - ns, 3)) * 0.95;
    group.scale.setScalar(eased);
    group.userData.targetSeparation = 0;
    group.userData.targetCutOffset = 0;
  }

  const target = group.userData.targetSeparation || 0;
  const targetCut = group.userData.targetCutOffset || 0;
  group.userData.separation += (target - group.userData.separation) * Math.min(1, dt * 4);
  group.userData.cutOffset += (targetCut - group.userData.cutOffset) * Math.min(1, dt * 4);

  const s = group.userData.separation;
  const co = group.userData.cutOffset;
  const layerGroups = group.userData.layerGroups;
  const n = layerGroups.length;

  for (let i = 0; i < n; i++) {
    const lg = layerGroups[i];
    const offsetY = -i * s * 0.45;
    lg.position.y = offsetY;
    if (lg.userData.cutMesh) {
      const baseRadius = lg.userData.baseRadius;
      lg.userData.cutMesh.position.set(co * baseRadius * 1.8, 0, co * baseRadius * 1.4);
    }
  }
}

export function disposeInterior(group) {
  if (!group) return;
  group.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });
}
