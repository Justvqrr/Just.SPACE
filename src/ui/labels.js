import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';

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
  const label = new CSS2DObject(div);
  label.position.y = yOffset;
  return label;
}
