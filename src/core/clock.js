import { CONFIG, J2000, J2000_DATE_MS } from '../config.js';

export class SimClock {
  constructor() {
    this.paused = false;
    this.speedIndex = CONFIG.REALTIME_SPEED_INDEX;
    this.daysSinceJ2000 = 0;
    this.elapsed = 0;
    this.realtime = true;
    this.rewinding = false;
    this.syncToReal();
  }

  syncToReal() {
    this.daysSinceJ2000 = (Date.now() - J2000_DATE_MS) / 86400000;
  }

  get speed() {
    return CONFIG.TIME_SPEED_STEPS[this.speedIndex] || 0;
  }

  get speedLabel() {
    return CONFIG.TIME_SPEED_LABELS[this.speedIndex] || '1×';
  }

  get isLive() {
    return this.speedIndex === CONFIG.REALTIME_SPEED_INDEX;
  }

  setSpeedIndex(idx) {
    this.speedIndex = idx;
    this.realtime = (idx === CONFIG.REALTIME_SPEED_INDEX);
    if (this.realtime) this.syncToReal();
  }

  tick(dt) {
    if (this.paused || this.rewinding) {
      this.elapsed += dt;
      return;
    }
    if (this.realtime) {
      this.syncToReal();
    } else {
      this.daysSinceJ2000 += dt * this.speed * CONFIG.BASE_TIME_SCALE;
    }
    this.elapsed += dt;
  }

  rewindToNow(duration = 1400) {
    this.rewinding = true;
    const targetDays = (Date.now() - J2000_DATE_MS) / 86400000;
    const start = this.daysSinceJ2000;
    const delta = targetDays - start;
    return new Promise(resolve => {
      if (Math.abs(delta) < 0.001) {
        this.daysSinceJ2000 = targetDays;
        this.realtime = true;
        this.rewinding = false;
        resolve();
        return;
      }
      const startTime = performance.now();
      const animate = () => {
        const t = Math.min(1, (performance.now() - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        this.daysSinceJ2000 = start + delta * eased;
        if (t < 1) requestAnimationFrame(animate);
        else {
          this.daysSinceJ2000 = targetDays;
          this.realtime = true;
          this.rewinding = false;
          resolve();
        }
      };
      animate();
    });
  }

  reset() {
    this.paused = false;
    this.speedIndex = CONFIG.REALTIME_SPEED_INDEX;
    this.realtime = true;
    this.elapsed = 0;
    this.rewinding = false;
    this.syncToReal();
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
    const dayF = B - D - Math.floor(30.6001 * E) + F;
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    const day = Math.floor(dayF);
    const frac = dayF - day;
    const hours = Math.floor(frac * 24);
    const minutes = Math.floor((frac * 24 - hours) * 60);
    const seconds = Math.floor(((frac * 24 - hours) * 60 - minutes) * 60);
    return { year, month, day, hours, minutes, seconds };
  }
}
