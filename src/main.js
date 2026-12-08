import * as THREE from 'three';
import { CONFIG } from './config.js';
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
import { createLabelRenderer, updateLabelFade } from './ui/labels.js';
import { setupInfoPanel } from './ui/info-panel.js';
import { setupTutorial } from './ui/tutorial.js';
import { setupSettings } from './ui/settings.js';
import { createScopeBanner } from './ui/scope-banner.js';

class ModeManager {
  constructor() {
    this.modes = {};
    this.current = null;
    this.onChange = null;
  }
  register(name, mode) { this.modes[name] = mode; }
  setChangeCallback(fn) { this.onChange = fn; }
  switchTo(name) {
    if (!this.modes[name] || this.current === name) return false;
    if (this.current && this.modes[this.current]) this.modes[this.current].setVisible(false);
    this.current = name;
    this.modes[name].setVisible(true);
    if (this.onChange) this.onChange(name, this.modes[name]);
    return true;
  }
  update(d, dt, e) {
    const m = this.modes[this.current];
    if (m && m.update) m.update(d, dt, e);
  }
  getPickables() {
    const m = this.modes[this.current];
    return (m && m.pickables) || [];
  }
  toggleGravity() {
    const m = this.modes[this.current];
    if (m && m.toggleGravity) return m.toggleGravity();
    return false;
  }
  reset() {
    Object.values(this.modes).forEach(m => { if (m.reset) m.reset(); });
  }
  getCurrentLabels() {
    const m = this.modes[this.current];
    return (m && m.labels) || [];
  }
  hideAllLabels() {
    Object.values(this.modes).forEach(mode => {
      if (mode.labels && mode.labels.forEach) {
        mode.labels.forEach(lbl => {
          if (lbl.element) {
            lbl.element.style.display = 'none';
            lbl.element.style.opacity = '0';
          }
        });
      }
    });
  }
}

const stage = document.getElementById('stage');
const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderPercent = document.getElementById('loader-percent');
const loaderTask = document.getElementById('loader-task');
const sleep = ms => new Promise(r => setTimeout(r, ms));

let scene, renderer, camera, controls, composer, bloomPass, labelRenderer, clock, starfield;
let modeManager, hud, infoPanel, scopeBanner, settingsUI, tutorialUI;
let labelsVisible = true;
let orbitsVisible = true;
let scopeByZoom = true;
let lastScopeSwitch = 0;
let lastScopeCheck = 0;
let isResetting = false;

const modeTitles = {
  'solar-system': 'SCOPE // SOLAR SYSTEM',
  'milky-way': 'SCOPE // MILKY WAY',
  'galaxy-map': 'SCOPE // GALAXY MAP',
  'universe-map': 'SCOPE // UNIVERSE MAP',
};

const modeCameraConfigs = {
  'solar-system': { pos: [80, 100, 180], target: [0, 0, 0], max: 6000 },
  'milky-way': { pos: [0, 1500, 2500], target: [0, 0, 0], max: 20000 },
  'galaxy-map': { pos: [0, 4000, 8000], target: [0, 0, 0], max: 80000 },
  'universe-map': { pos: [0, 10000, 20000], target: [0, 0, 0], max: 200000 },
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
      try { await step.work(); } catch (e) { console.error('Step failed:', step.text, e); }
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
  bloomPass = comp.bloomPass;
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

function animateCameraTo(pos, target, duration = 1000) {
  return new Promise(resolve => {
    controls.enabled = false;
    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();
    const endPos = new THREE.Vector3(...pos);
    const endTarget = new THREE.Vector3(...target);
    const startTime = performance.now();
    const animate = () => {
      const t = Math.min(1, (performance.now() - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(startPos, endPos, eased);
      controls.target.lerpVectors(startTarget, endTarget, eased);
      controls.update();
      if (t < 1) requestAnimationFrame(animate);
      else { controls.enabled = true; resolve(); }
    };
    animate();
  });
}

async function initUI() {
  hud = setupHUD(clock);
  infoPanel = setupInfoPanel();
  scopeBanner = createScopeBanner();

  modeManager.switchTo('solar-system');

  modeManager.setChangeCallback((name) => {
    modeManager.hideAllLabels();
    const cfg = modeCameraConfigs[name];
    if (cfg) {
      if (controls) controls.maxDistance = cfg.max;
    }
    infoPanel.hide();
    if (name !== 'solar-system') {
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.exitInterior) solar.exitInterior();
    }
  });

  setupModeSwitcher(name => {
    if (isResetting) return;
    scopeByZoom = false;
    const solar = modeManager.modes['solar-system'];
    if (solar && solar.currentInterior) solar.exitInterior();
    modeManager.switchTo(name);
    scopeBanner.show(name);
    lastScopeSwitch = performance.now();
    const cfg = modeCameraConfigs[name];
    if (cfg) {
      animateCameraTo(cfg.pos, cfg.target, 1200).then(() => {
        scopeByZoom = true;
      });
    } else {
      setTimeout(() => { scopeByZoom = true; }, 500);
    }
  });

  setupControls(clock, {
    toggleGravity: () => modeManager.toggleGravity(),
    isResetting: () => isResetting,
    reset: async () => {
      if (isResetting) return;
      isResetting = true;
      scopeByZoom = false;
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.exitInterior) solar.exitInterior();
      modeManager.switchTo('solar-system');
      const cfg = modeCameraConfigs['solar-system'];
      if (cfg) {
        controls.maxDistance = cfg.max;
        await animateCameraTo(cfg.pos, cfg.target, 1200);
      }
      await clock.rewindToNow(1000);
      clock.paused = false;
      clock.speedIndex = CONFIG.REALTIME_SPEED_INDEX;
      clock.realtime = true;
      hud.syncSlider();
      infoPanel.hide();
      scopeBanner.show('solar-system');
      lastScopeSwitch = performance.now();
      isResetting = false;
      scopeByZoom = true;
    },
  });

  setupInput(renderer, camera, () => modeManager.getPickables(), obj => {
    if (obj.userData && obj.userData.kind === 'interior-layer') {
      if (obj.userData.layerData) infoPanel.show(obj.userData.layerData);
      return;
    }
    if (modeManager.current === 'solar-system') {
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.currentInterior && solar.interiorJustOpened) return;
      if (solar && solar.currentInterior) {
        const targetPlanet = solar.interiorTargetPlanet;
        if (targetPlanet === obj) {
          solar.exitInterior();
          const wp = new THREE.Vector3();
          obj.getWorldPosition(wp);
          animateCameraTo([wp.x + 20, wp.y + 15, wp.z + 20], [wp.x, wp.y, wp.z], 800);
          return;
        }
        solar.exitInterior();
      }
      if (obj.userData && (obj.userData.kind === 'planet' || obj.userData.kind === 'dwarf')) {
        const interior = solar.enterInterior(obj);
        const wp = new THREE.Vector3();
        obj.getWorldPosition(wp);
        const displayRadius = obj.userData.displayRadius || 1;
        const dist = Math.max(displayRadius * 6, 8);
        animateCameraTo(
          [wp.x + dist, wp.y + dist * 0.7, wp.z + dist],
          [wp.x, wp.y, wp.z],
          1000
        );
        if (obj.userData.info) infoPanel.show(obj.userData.info);
        return;
      }
    }
    if (obj.userData && obj.userData.info) infoPanel.show(obj.userData.info);
  });

  tutorialUI = setupTutorial();

  settingsUI = setupSettings({
    setBloom: (v) => { if (bloomPass) bloomPass.strength = v; },
    setLabels: (v) => { labelsVisible = v; },
    setOrbits: (v) => {
      orbitsVisible = v;
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.setOrbitsVisible) solar.setOrbitsVisible(v);
    },
    setGravityDefault: (v) => {
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.setGravity) solar.setGravity(v);
      const btn = document.getElementById('btn-gravity');
      if (btn) btn.classList.toggle('active', v);
    },
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const solar = modeManager.modes['solar-system'];
      if (solar && solar.currentInterior) {
        solar.exitInterior();
        const cfg = modeCameraConfigs['solar-system'];
        animateCameraTo(cfg.pos, cfg.target, 1000);
      }
    }
  });
}

function checkScopeByZoom() {
  if (!scopeByZoom || isResetting) return;
  if (performance.now() - lastScopeSwitch < CONFIG.SCOPE_COOLDOWN_MS) return;
  const solar = modeManager.modes['solar-system'];
  if (solar && solar.currentInterior) return;

  const dist = camera.position.length();
  const T = CONFIG.SCOPE_THRESHOLDS;
  let scope = modeManager.current;

  if (modeManager.current === 'solar-system') {
    if (dist > T.SOLAR_OUT) scope = 'milky-way';
  } else if (modeManager.current === 'milky-way') {
    if (dist > T.MILKY_OUT) scope = 'galaxy-map';
    else if (dist < T.MILKY_IN) scope = 'solar-system';
  } else if (modeManager.current === 'galaxy-map') {
    if (dist > T.GALAXY_OUT) scope = 'universe-map';
    else if (dist < T.GALAXY_IN) scope = 'milky-way';
  } else if (modeManager.current === 'universe-map') {
    if (dist < T.UNIVERSE_IN) scope = 'galaxy-map';
  }

  if (scope !== modeManager.current) {
    if (modeManager.switchTo(scope)) {
      scopeBanner.show(scope);
      lastScopeSwitch = performance.now();
      const cfg = modeCameraConfigs[scope];
      if (cfg) controls.maxDistance = cfg.max;
    }
  }
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
  const pixelRatio = renderer.getPixelRatio();
  if (composer.passes) {
    for (const p of composer.passes) {
      if (p.material && p.material.uniforms && p.material.uniforms.resolution) {
        p.material.uniforms.resolution.value.x = 1 / (window.innerWidth * pixelRatio);
        p.material.uniforms.resolution.value.y = 1 / (window.innerHeight * pixelRatio);
      }
    }
  }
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

  lastScopeCheck += dt;
  if (lastScopeCheck > 0.25) {
    checkScopeByZoom();
    lastScopeCheck = 0;
  }

  const labels = modeManager.getCurrentLabels();
  updateLabelFade(camera, labels, labelsVisible);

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
