import * as THREE from 'three';
import { makeNoise2D, fbm, hashString } from './noise.js';

export function generatePlanetTexture(planetId, colorHex, size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(canvas.width, canvas.height);
  const data = img.data;
  const noise = makeNoise2D(hashString(planetId));

  const r0 = (colorHex >> 16) & 255;
  const g0 = (colorHex >> 8) & 255;
  const b0 = colorHex & 255;

  for (let y = 0; y < canvas.height; y++) {
    const v = y / canvas.height;
    for (let x = 0; x < canvas.width; x++) {
      const u = x / canvas.width;
      let r = r0;
      let g = g0;
      let b = b0;

      if (planetId === 'earth') {
        const continents = fbm(noise, u * 4, v * 4, 5) * 1.4;
        const clouds = fbm(noise, u * 8 + 50, v * 8 + 50, 4);
        const polar = Math.abs(v - 0.5);
        if (continents > 0.08 && polar < 0.43) {
          const landHue = (continents - 0.08) * 60;
          r = 60 + landHue * 1.4;
          g = 100 + landHue * 1.1;
          b = 40 + landHue * 0.4;
          if (continents > 0.35) {
            r = 120 + landHue;
            g = 130 + landHue * 0.8;
            b = 80;
          }
        } else {
          const depth = Math.min(1, -continents * 2.5 + 0.3);
          r = 8 + 20 * (1 - depth);
          g = 30 + 55 * (1 - depth);
          b = 65 + 90 * (1 - depth);
        }
        if (polar > 0.42) {
          const polarFactor = Math.min(1, (polar - 0.42) * 8);
          r = r * (1 - polarFactor) + 235 * polarFactor;
          g = g * (1 - polarFactor) + 240 * polarFactor;
          b = b * (1 - polarFactor) + 245 * polarFactor;
        }
        if (clouds > 0.22) {
          const c = Math.min(1, (clouds - 0.22) * 3.5);
          r = r + (250 - r) * c * 0.75;
          g = g + (250 - g) * c * 0.75;
          b = b + (250 - b) * c * 0.75;
        }
      } else if (planetId === 'mars') {
        const n = fbm(noise, u * 5, v * 5, 5);
        const shade = 0.65 + n * 0.55;
        r = Math.min(255, r0 * shade + n * 40);
        g = Math.min(255, g0 * shade + n * 12);
        b = Math.min(255, b0 * shade * 0.9);
        const canyon = Math.abs(fbm(noise, u * 12 + 10, v * 12, 3));
        if (canyon < 0.06) {
          r *= 0.7;
          g *= 0.55;
          b *= 0.5;
        }
        if (Math.abs(v - 0.5) > 0.46) {
          r = r * 0.6 + 180 * 0.4;
          g = g * 0.6 + 190 * 0.4;
          b = b * 0.6 + 200 * 0.4;
        }
      } else if (planetId === 'jupiter' || planetId === 'saturn') {
        const band = Math.sin(v * Math.PI * 22) * 0.5 + 0.5;
        const warp = fbm(noise, u * 4, v * 8, 3) * 0.25;
        const t = band * 0.65 + warp;
        const shade = 0.7 + t * 0.35;
        r = Math.min(255, r0 * shade + t * 25);
        g = Math.min(255, g0 * shade + t * 15);
        b = Math.min(255, b0 * shade + t * 8);
        if (planetId === 'jupiter') {
          const dx = (u - 0.68) * 1.4;
          const dy = (v - 0.42) * 5;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 0.18) {
            const k = 1 - d / 0.18;
            r = r * (1 - k) + 210 * k;
            g = g * (1 - k) + 90 * k;
            b = b * (1 - k) + 70 * k;
          }
        }
      } else if (planetId === 'venus') {
        const n = fbm(noise, u * 3, v * 3, 5);
        const shade = 0.7 + n * 0.4;
        r = Math.min(255, r0 * shade + n * 15);
        g = Math.min(255, g0 * shade + n * 10);
        b = Math.min(255, b0 * shade);
      } else if (planetId === 'mercury') {
        const n = fbm(noise, u * 8, v * 8, 6);
        const craters = Math.abs(fbm(noise, u * 24, v * 24, 3));
        const shade = 0.6 + n * 0.35 + (craters > 0.35 ? -0.25 : 0);
        r = Math.min(255, r0 * shade);
        g = Math.min(255, g0 * shade);
        b = Math.min(255, b0 * shade);
      } else if (planetId === 'uranus' || planetId === 'neptune') {
        const n = fbm(noise, u * 3, v * 3, 4);
        const shade = 0.8 + n * 0.25;
        r = Math.min(255, r0 * shade);
        g = Math.min(255, g0 * shade);
        b = Math.min(255, b0 * shade + n * 15);
      } else {
        const n = fbm(noise, u * 4, v * 4, 4);
        const shade = 0.7 + n * 0.4;
        r = Math.min(255, r0 * shade);
        g = Math.min(255, g0 * shade);
        b = Math.min(255, b0 * shade);
      }

      const idx = (y * canvas.width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function generateMoonTexture(colorHex, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(canvas.width, canvas.height);
  const data = img.data;
  const noise = makeNoise2D(colorHex + 7);

  const r0 = (colorHex >> 16) & 255;
  const g0 = (colorHex >> 8) & 255;
  const b0 = colorHex & 255;

  for (let y = 0; y < canvas.height; y++) {
    const v = y / canvas.height;
    for (let x = 0; x < canvas.width; x++) {
      const u = x / canvas.width;
      const n = fbm(noise, u * 6, v * 6, 4);
      const shade = 0.55 + n * 0.5;
      const idx = (y * canvas.width + x) * 4;
      data[idx] = Math.min(255, r0 * shade);
      data[idx + 1] = Math.min(255, g0 * shade);
      data[idx + 2] = Math.min(255, b0 * shade);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function generateRingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    let brightness = 0.65 + Math.sin(t * 45) * 0.08 + Math.random() * 0.06;
    if (t > 0.58 && t < 0.66) brightness *= 0.12;
    if (t > 0.82 && t < 0.85) brightness *= 0.4;
    if (t < 0.05) brightness *= 0.3;
    if (t > 0.95) brightness *= 0.2;
    const c = Math.floor(brightness * 255);
    ctx.fillStyle = `rgb(${c}, ${Math.floor(c * 0.88)}, ${Math.floor(c * 0.68)})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
