import * as THREE from 'three';
import { solveKepler, trueAnomaly, radius } from './kepler.js';
import { CONFIG } from '../config.js';

const DEG = Math.PI / 180;

function orbitalToCartesian(xOrb, yOrb, w, om, inc) {
  const cosw = Math.cos(w);
  const sinw = Math.sin(w);
  const cosom = Math.cos(om);
  const sinom = Math.sin(om);
  const cosi = Math.cos(inc);
  const sini = Math.sin(inc);

  const x = (cosw * cosom - sinw * sinom * cosi) * xOrb + (-sinw * cosom - cosw * sinom * cosi) * yOrb;
  const y = (cosw * sinom + sinw * cosom * cosi) * xOrb + (-sinw * sinom + cosw * cosom * cosi) * yOrb;
  const z = (sinw * sini) * xOrb + (cosw * sini) * yOrb;

  return { x, y, z };
}

export function positionFromMeanAnomaly(planet, daysSinceJ2000) {
  const n = (2 * Math.PI) / planet.period;
  const M = planet.M0 * DEG + n * daysSinceJ2000;
  const E = solveKepler(M, planet.e);
  const nu = trueAnomaly(E, planet.e);
  const r = radius(planet.a, planet.e, nu);

  const xOrb = r * Math.cos(nu);
  const yOrb = r * Math.sin(nu);
  const cart = orbitalToCartesian(xOrb, yOrb, planet.w * DEG, planet.om * DEG, planet.i * DEG);

  const s = CONFIG.AU_TO_UNITS;
  return new THREE.Vector3(cart.x * s, cart.z * s, -cart.y * s);
}

export function orbitPoints(planet, segments = 256) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const nu = (i / segments) * Math.PI * 2;
    const r = radius(planet.a, planet.e, nu);
    const xOrb = r * Math.cos(nu);
    const yOrb = r * Math.sin(nu);
    const cart = orbitalToCartesian(xOrb, yOrb, planet.w * DEG, planet.om * DEG, planet.i * DEG);
    const s = CONFIG.AU_TO_UNITS;
    pts.push(new THREE.Vector3(cart.x * s, cart.z * s, -cart.y * s));
  }
  return pts;
}
