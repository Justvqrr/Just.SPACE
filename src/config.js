export const CONFIG = {
  AU_TO_UNITS: 30,
  SUN_RADIUS: 4,
  CAMERA_NEAR: 0.1,
  CAMERA_FAR: 100000,
  CAMERA_FOV: 55,
  COLOR_SUN: 0xffaa33,
  COLOR_ACCENT: 0x00f0ff,
  COLOR_ACCENT_2: 0xff00c8,
  COLOR_ORBIT: 0x3a5a7a,
  BASE_TIME_SCALE: 1,
  TIME_SPEED_STEPS: [0.01, 0.1, 1, 10, 100, 1000, 10000],
  TIME_SPEED_LABELS: ['0.01×', '0.1×', '1×', '10×', '100×', '1k×', '10k×'],
  STAR_COUNT: 6000,
  STAR_RADIUS_MIN: 200,
  STAR_RADIUS_MAX: 4000,
  ASTEROID_COUNT: 12000,
  KUIPER_COUNT: 4000,
  GRAVITY_GRID_SEGMENTS: 32,
  GRAVITY_STRENGTH_SCALE: 0.3,
  BLOOM_STRENGTH: 1.1,
  BLOOM_RADIUS: 0.6,
  BLOOM_THRESHOLD: 0.25,
  HABITABLE_ZONE_INNER: 0.95,
  HABITABLE_ZONE_OUTER: 1.37,
  SCOPE_THRESHOLDS: {
    SOLAR_MAX: 400,
    MILKY_MAX: 1200,
    GALAXY_MAX: 2500,
    UNIVERSE_MAX: 8000,
  },
  LABEL_FADE_NEAR: 30,
  LABEL_FADE_FAR: 600,
  REALTIME_SPEED_INDEX: 2,
};

export const J2000 = 2451545.0;
export const J2000_DATE_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

export const MOON_DATA = {
  earth: [{ name: 'Ay', distance: 0.00257, size: 1737, period: 27.32, color: 0xbbbbbb }],
  mars: [
    { name: 'Phobos', distance: 0.000063, size: 11, period: 0.319, color: 0x776655 },
    { name: 'Deimos', distance: 0.000157, size: 6, period: 1.263, color: 0x887766 },
  ],
  jupiter: [
    { name: 'Io', distance: 0.00282, size: 1821, period: 1.769, color: 0xffdd44 },
    { name: 'Europa', distance: 0.00449, size: 1561, period: 3.551, color: 0xeeeecc },
    { name: 'Ganymede', distance: 0.00716, size: 2634, period: 7.155, color: 0xaa9988 },
    { name: 'Callisto', distance: 0.01259, size: 2410, period: 16.689, color: 0x665544 },
  ],
  saturn: [
    { name: 'Mimas', distance: 0.00124, size: 198, period: 0.942, color: 0xaaaaaa },
    { name: 'Enceladus', distance: 0.00159, size: 252, period: 1.370, color: 0xeeeeff },
    { name: 'Tethys', distance: 0.00197, size: 531, period: 1.888, color: 0xbbbbbb },
    { name: 'Titan', distance: 0.00817, size: 2575, period: 15.945, color: 0xdd9944 },
    { name: 'Iapetus', distance: 0.02380, size: 735, period: 79.321, color: 0x887766 },
  ],
  uranus: [
    { name: 'Miranda', distance: 0.00087, size: 236, period: 1.413, color: 0xbbbbbb },
    { name: 'Ariel', distance: 0.00128, size: 579, period: 2.520, color: 0xcccccc },
    { name: 'Umbriel', distance: 0.00178, size: 585, period: 4.144, color: 0x665544 },
    { name: 'Titania', distance: 0.00291, size: 789, period: 8.706, color: 0xaa9988 },
    { name: 'Oberon', distance: 0.00390, size: 761, period: 13.463, color: 0x776655 },
  ],
  neptune: [
    { name: 'Triton', distance: 0.00237, size: 1353, period: 5.877, color: 0xddccbb },
    { name: 'Nereid', distance: 0.03686, size: 170, period: 360.13, color: 0x887766 },
  ],
  pluto: [{ name: 'Charon', distance: 0.00013, size: 606, period: 6.387, color: 0xaaaaaa }],
};
