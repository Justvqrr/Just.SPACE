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
  group.userData.separation = 0;
  group.userData.targetSeparation = 1;
  group.userData.cutOffset = 0;
  group.userData.targetCutOffset = 1;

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
      roughness: 0.72,
      metalness: 0.08,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(layer.color).multiplyScalar(0.06),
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
    const cutMat = new THREE.MeshStandardMaterial({
      color: i === 0 ? 0xffffff : layer.color,
      roughness: 0.72,
      metalness: 0.08,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(layer.color).multiplyScalar(0.06),
    });
    if (i === 0) cutMat.map = surfaceTex;
    const cutMesh = new THREE.Mesh(cutGeom, cutMat);
    cutMesh.userData.isCutPiece = true;
    cutMesh.userData.pickable = true;
    cutMesh.userData.kind = 'interior-layer';
    cutMesh.userData.layerData = mainMesh.userData.layerData;
    layerGroup.add(cutMesh);

    const labelData = layer;
    layerGroup.userData.mainMesh = mainMesh;
    layerGroup.userData.cutMesh = cutMesh;

    group.add(layerGroup);
    group.userData.layerGroups.push(layerGroup);
  }

  return group;
}

export function updateInterior(group, dt) {
  if (!group || !group.userData.isInterior) return;

  const target = group.userData.targetSeparation || 0;
  const targetCut = group.userData.targetCutOffset || 0;

  group.userData.separation += (target - group.userData.separation) * Math.min(1, dt * 3.5);
  group.userData.cutOffset += (targetCut - group.userData.cutOffset) * Math.min(1, dt * 3.5);

  const s = group.userData.separation;
  const co = group.userData.cutOffset;
  const layerGroups = group.userData.layerGroups;
  const n = layerGroups.length;

  for (let i = 0; i < n; i++) {
    const lg = layerGroups[i];
    const offsetY = -i * s * 0.35;
    lg.position.y = offsetY;

    if (lg.userData.cutMesh) {
      const baseRadius = lg.userData.baseRadius;
      lg.userData.cutMesh.position.set(co * baseRadius * 1.6, 0, co * baseRadius * 1.2);
    }
  }
}

export function setInteriorSeparated(group, separated) {
  if (!group || !group.userData.isInterior) return;
  group.userData.targetSeparation = separated ? 1 : 0;
  group.userData.targetCutOffset = separated ? 1 : 0;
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
