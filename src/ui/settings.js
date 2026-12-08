const STORAGE_KEY = 'justspace_settings';

const DEFAULTS = {
  bloom: 1.1,
  labels: true,
  orbits: true,
  gravity: false,
};

export function setupSettings(callbacks) {
  const modal = document.getElementById('settings');
  const closeBtn = document.getElementById('settings-close');
  const settingsIcon = document.getElementById('settings-icon');
  const bloomInput = document.getElementById('set-bloom');
  const labelsInput = document.getElementById('set-labels');
  const orbitsInput = document.getElementById('set-orbits');
  const gravityInput = document.getElementById('set-gravity');
  const defaultsBtn = document.getElementById('set-defaults');

  if (!modal) return { show: () => {}, hide: () => {}, state: DEFAULTS };

  let state = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state = { ...DEFAULTS, ...saved };
  } catch (e) {}

  bloomInput.value = state.bloom;
  labelsInput.checked = state.labels;
  orbitsInput.checked = state.orbits;
  gravityInput.checked = state.gravity;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function apply() {
    if (callbacks.setBloom) callbacks.setBloom(state.bloom);
    if (callbacks.setLabels) callbacks.setLabels(state.labels);
    if (callbacks.setOrbits) callbacks.setOrbits(state.orbits);
    save();
  }

  bloomInput.addEventListener('input', e => {
    state.bloom = Number(e.target.value);
    apply();
  });
  labelsInput.addEventListener('change', e => {
    state.labels = e.target.checked;
    apply();
  });
  orbitsInput.addEventListener('change', e => {
    state.orbits = e.target.checked;
    apply();
  });
  gravityInput.addEventListener('change', e => {
    state.gravity = e.target.checked;
    if (callbacks.setGravityDefault) callbacks.setGravityDefault(state.gravity);
    save();
  });

  defaultsBtn.addEventListener('click', () => {
    state = { ...DEFAULTS };
    bloomInput.value = state.bloom;
    labelsInput.checked = state.labels;
    orbitsInput.checked = state.orbits;
    gravityInput.checked = state.gravity;
    apply();
    if (callbacks.setGravityDefault) callbacks.setGravityDefault(state.gravity);
  });

  const show = () => {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('visible'));
  };
  const hide = () => {
    modal.classList.remove('visible');
    setTimeout(() => { modal.hidden = true; }, 400);
  };

  settingsIcon.addEventListener('click', show);
  closeBtn.addEventListener('click', hide);
  modal.addEventListener('click', e => { if (e.target === modal) hide(); });

  setTimeout(() => {
    apply();
    if (callbacks.setGravityDefault) callbacks.setGravityDefault(state.gravity);
  }, 100);

  return { show, hide, state };
}
