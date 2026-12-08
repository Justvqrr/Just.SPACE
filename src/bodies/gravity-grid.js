import { createGravityGrid, visualMassFromReal, gridRadiusFromMass } from '../physics/gravity-field.js';

export function attachGravityGrid(bodyGroup, realMass) {
  const visualMass = visualMassFromReal(realMass);
  const radius = gridRadiusFromMass(realMass);
  const grid = createGravityGrid(visualMass, radius);
  grid.visible = false;
  grid.position.copy(bodyGroup.position);
  bodyGroup.userData.gravityGrid = grid;
  return grid;
}

export function setGravityVisible(root, visible) {
  root.traverse(obj => {
    if (obj.userData && obj.userData.isGravityGrid) {
      obj.visible = visible;
    }
  });
}
