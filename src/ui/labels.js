import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createLabelRenderer(container) {
  const renderer = new CSS2DRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.domElement.style.position = 'absolute';
  renderer.domElement.style.top = '0';
  renderer.domElement.style.left = '0';
  renderer.domElement.style.pointerEvents = 'none';
  renderer.domElement.style.zIndex = '5';
  container.appendChild(renderer.domElement);
  return renderer;
}

export function createLabel(text, yOffset = 0) {
  const div = document.createElement('div');
  div.className = 'planet-label';
  div.textContent = text;
  div.style.opacity = '0';
  const label = new CSS2DObject(div);
  label.position.y = yOffset;
  return label;
}

const _worldPos = new THREE.Vector3();

export function updateLabelFade(camera, labels, visible) {
  if (!labels) return;
  const near = CONFIG.LABEL_FADE_NEAR;
  const far = CONFIG.LABEL_FADE_FAR;
  const far2 = CONFIG.LABEL_FADE_FAR2;
  for (const label of labels) {
    if (!label.parent) continue;
    label.parent.getWorldPosition(_worldPos);
    const dist = camera.position.distanceTo(_worldPos);
    let op;
    if (!visible) op = 0;
    else if (dist < near) op = Math.max(0.15, dist / near);
    else if (dist < far) op = 1;
    else if (dist < far2) op = 1 - (dist - far) / (far2 - far);
    else op = 0;
    op = Math.max(0, Math.min(1, op));
    if (label.element) {
      label.element.style.opacity = op;
      label.element.style.display = op < 0.02 ? 'none' : 'block';
    }
  }
}
