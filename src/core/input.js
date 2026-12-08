import * as THREE from 'three';

export function setupInput(renderer, camera, getPickables, onPick) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  const el = renderer.domElement;

  el.addEventListener('pointerdown', e => {
    downPos.x = e.clientX;
    downPos.y = e.clientY;
  });

  el.addEventListener('pointerup', e => {
    const dx = e.clientX - downPos.x;
    const dy = e.clientY - downPos.y;
    if (dx * dx + dy * dy > 25) return;

    const rect = el.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    const pickables = typeof getPickables === 'function' ? getPickables() : getPickables;
    if (!pickables || !pickables.length) return;

    const hits = raycaster.intersectObjects(pickables, true);
    if (hits.length) {
      let obj = hits[0].object;
      while (obj && !obj.userData.pickable) obj = obj.parent;
      if (obj) onPick(obj);
    }
  });
}
