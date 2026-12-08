import * as THREE from 'three';
import { createScene, createStarfield } from './core/scene.js';
import { createCamera } from './core/camera.js';
import { createRenderer, createComposer } from './core/renderer.js';
import { SimClock } from './core/clock.js';
import { setupInput } from './core/input.js';

import { SolarSystemMode } from './modes/solar-system.js';
import { MilkyWayMode } from './modes/milky-way.js';
import { GalaxyMapMode } from './modes/galaxy-map.js';
import { UniverseMapMode } from './modes/universe-map.js';

import { setupModeSwitcher } from './ui/mode-switcher.js';
import { setupHUD, setupControls } from './ui/hud.js';
import { createLabelRenderer } from './ui/labels.js';
import { setupInfoPanel } from './ui/info-panel.js';

class ModeManager {
  constructor() {
    this.modes = {};
    this.current = null;
    this.onChange = null;
  }
  register(name, mode) {
    this.modes[name] = mode;
  }
  setChangeCallback(fn) {
    this.onChange = fn;
  }
  switchTo(name) {
    if (!this.modes[name] || this.current === name) return false;
    if (this.current && this.modes[this.current]) {
      this.modes[this.current].setVisible(false);
    }
    this.current = name;
    this.modes[name].setVisible(true);
    if (this.onChange) this.onChange(name, this.modes[name]);
    return true;
  }
  update(daysSinceJ2000, dt, elapsed) {
    const mode = this.modes[this.current];
    if (mode && mode.update) mode.update(daysSinceJ2000, dt, elapsed);
  }
  getPickables() {
    const mode = this.modes[this.current];
    return (mode && mode.pickables) || [];
  }
  toggleGravity() {
    const mode = this.modes[this.current];
    if (mode && mode.toggleGravity) return mode.toggleGravity();
    return false;
  }
  reset() {
    Object.values(this.modes).forEach(m => { if (m.reset) m.reset(); });
  }
}

const stage = document.getElementById('stage');
const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderPercent = document.getElementById('loader-percent');
const loaderTask = document.getElementById('loader-task');

const sleep = ms => new Promise(r => setTimeout(r, ms));

let scene, renderer, camera, controls, composer, labelRenderer, clock, starfield;
let modeManager, hud, infoPanel;

const modeTitles = {
  'solar-system': 'SCOPE // SOLAR SYSTEM',
  'milky-way': 'SCOPE // MILKY WAY',
  'galaxy-map': 'SCOPE // GALAXY MAP',
  'universe-map': 'SCOPE // UNIVERSE MAP',
};

const modeHints = {
  'solar-system': 'Gezegen seç · Kuyruklu yıldızları izle · Lagrange noktalarını gör',
  'milky-way': 'Yıldızlara tıkla · Ötegezegen sistemlerini keşfet',
  'galaxy-map': 'Galaksilere tıkla · Kümeleri ve boşlukları gör',
  'universe-map': 'Kozmik ağı keşfet · Kuazarları incele',
};

const modeCameraConfigs = {
  'solar-system': { pos: [80, 100, 180], target: [0, 0, 0], max: 3000 },
  'milky-way': { pos: [0, 300, 600], target: [0, 0, 0], max: 2500 },
  'galaxy-map': { pos: [0, 400, 800], target: [0, 0, 0], max: 3000 },
  'universe-map': { pos: [0, 500, 1000], target: [0, 0, 0], max: 4000 },
};

function updateLoaderProgress(percent) {
  if (loaderBar) loaderBar.style.width = Math.max(0, Math.min(100, percent)) + '%';
  if (loaderPercent) loaderPercent.textContent = String(Math.round(percent)).padStart(2, '0');
}

function updateLoaderTask(text) {
  if (loaderTask) loaderTask.textContent = text;
}

async function runLoader() {
  const steps = [
    { text: 'Uzay-zaman dokusu başlatılıyor', work: initRenderer },
    { text: 'Yıldız alanı oluşturuluyor', work: initStarfield },
    { text: 'Güneş sistemi derleniyor', work: initSolarSystem },
    { text: 'Gezegen yörüngeleri hesaplanıyor', work: null },
    { text: 'Asteroit kuşağı fırlatılıyor', work: null },
    { text: 'Kuiper kuşağı yerleştiriliyor', work: null },
    { text: 'Kuyruklu yıldızlar yükleniyor', work: null },
    { text: 'Uzay araçları konumlandırılıyor', work: null },
    { text: 'Samanyolu modu işleniyor', work: initMilkyWay },
    { text: 'Galaksi haritası dokunuyor', work: initGalaxyMap },
    { text: 'Evren ağı kuruluyor', work: initUniverseMap },
    { text: 'Arayüz bağlanıyor', work: initUI },
    { text: 'Sistem hazır', work: null },
  ];

  const total = steps.length;
  for (let i = 0; i < total; i++) {
    const step = steps[i];
    updateLoaderTask(step.text);
    updateLoaderProgress((i / total) * 100);
    await sleep(130);
    if (step.work) {
      try {
        await step.work();
      } catch (e) {
        console.error('Step failed:', step.text, e);
      }
    }
  }
  updateLoaderTask('Sistem hazır');
  updateLoaderProgress(100);
  await sleep(500);
  loader.classList.add('loader-out');
  await sleep(500);
  loader.style.display = 'none';
  document.getElementById('app').classList.add('app-in');
  startRenderLoop();
}

async function initRenderer() {
  scene = createScene();
  renderer = createRenderer(stage);
  const cam = createCamera(renderer);
  camera = cam.camera;
  controls = cam.controls;
  const comp = createComposer(renderer, scene, camera);
  composer = comp.composer;
  labelRenderer = createLabelRenderer(stage);
  clock = new SimClock();
}

async function initStarfield() {
  starfield = createStarfield();
  scene.add(starfield);
  await sleep(20);
}

async function initSolarSystem() {
  modeManager = new ModeManager();
  const solar = new SolarSystemMode(scene);
  solar.build();
  modeManager.register('solar-system', solar);
  await sleep(40);
}

async function initMilkyWay() {
  const mw = new MilkyWayMode(scene);
  mw.build();
  modeManager.register('milky-way', mw);
  await sleep(20);
}

async function initGalaxyMap() {
  const gm = new GalaxyMapMode(scene);
  gm.build();
  modeManager.register('galaxy-map', gm);
  await sleep(20);
}

async function initUniverseMap() {
  const um = new UniverseMapMode(scene);
  um.build();
  modeManager.register('universe-map', um);
  await sleep(20);
}

async function initUI() {
  hud = setupHUD(clock);
  infoPanel = setupInfoPanel();

  modeManager.switchTo('solar-system');

  modeManager.setChangeCallback((name) => {
    document.getElementById('mode-label').textContent = modeTitles[name];
    document.getElementById('mode-hint').textContent = modeHints[name];
    const cfg = modeCameraConfigs[name];
    if (cfg) {
      camera.position.set(...cfg.pos);
      controls.target.set(...cfg.target);
      controls.maxDistance = cfg.max;
      controls.update();
    }
    infoPanel.hide();
  });

  setupModeSwitcher(name => {
    modeManager.switchTo(name);
  });

  setupControls(clock, {
    toggleGravity: () => modeManager.toggleGravity(),
    reset: () => {
      clock.reset();
      document.getElementById('time-slider').value = 2;
      hud.refreshSpeed();
      modeManager.reset();
      const cfg = modeCameraConfigs[modeManager.current];
      if (cfg) {
        camera.position.set(...cfg.pos);
        controls.target.set(...cfg.target);
      }
      infoPanel.hide();
    },
  });

  setupInput(renderer, camera, () => modeManager.getPickables(), obj => {
    if (obj.userData.info) infoPanel.show(obj.userData.info);
  });

  window.addEventListener('resize', onResize);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
}

let lastTime = performance.now();
let fpsAccum = 0;
let frameCount = 0;

function startRenderLoop() {
  lastTime = performance.now();
  requestAnimationFrame(animate);
}

function animate(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  frameCount++;
  fpsAccum += dt;
  let fps = 0;
  if (fpsAccum >= 0.5) {
    fps = frameCount / fpsAccum;
    frameCount = 0;
    fpsAccum = 0;
  }

  clock.tick(dt);
  modeManager.update(clock.daysSinceJ2000, dt, clock.elapsed);

  if (starfield) starfield.rotation.y += dt * 0.0008;

  controls.update();
  composer.render();
  labelRenderer.render(scene, camera);
  if (hud) hud.update(fps || 60);

  requestAnimationFrame(animate);
}

runLoader().catch(err => {
  console.error(err);
  updateLoaderTask('HATA // ' + (err.message || 'bilinmeyen hata').slice(0, 60));
});
