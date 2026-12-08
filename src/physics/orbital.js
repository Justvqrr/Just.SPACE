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

  return { x, y, z
