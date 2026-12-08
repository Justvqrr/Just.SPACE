import { CONFIG, J2000 } from '../config.js';

export class SimClock {
  constructor() {
    this.paused = false;
    this.speedIndex = 2;
    this.daysSinceJ2000 = 0;
    this.elapsed = 0;
  }

  get speed() {
    return CONFIG.TIME_SPEED_STEPS[this.speedIndex];
  }

  get speedLabel() {
    return CONFIG.TIME_SPEED_LABELS[this.speedIndex];
  }

  tick(dt) {
    if (this.paused) return;
    this.daysSinceJ2000 += dt * this.speed * CONFIG.BASE_TIME_SCALE;
    this.elapsed += dt;
  }

  reset() {
    this.daysSinceJ2000 = 0;
    this.elapsed = 0;
    this.paused = false;
    this.speedIndex = 2;
  }

  getDate() {
    const jd = J2000 + this.daysSinceJ2000;
    const jd0 = jd + 0.5;
    const Z = Math.floor(jd0);
    const F = jd0 - Z;
    let A = Z;
    if (Z >= 2299161) {
      const alpha = Math.floor((Z - 1867216.25) / 36524.25);
      A = Z + 1 + alpha - Math.floor(alpha / 4);
    }
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E) + F;
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    return { year, month, day: Math.floor(day) };
  }
}
