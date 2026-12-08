const MONTHS = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];

export function setupHUD(clock) {
  const dateEl = document.getElementById('readout-date');
  const clockEl = document.getElementById('readout-clock');
  const speedEl = document.getElementById('readout-speed');
  const fpsEl = document.getElementById('readout-fps');
  const timeSlider = document.getElementById('time-slider');
  const timeVal = document.getElementById('time-val');

  let fpsAcc = 0;
  let fpsCount = 0;

  timeSlider.addEventListener('input', e => {
    clock.setSpeedIndex(Number(e.target.value));
    updateSpeedLabel();
  });

  function updateSpeedLabel() {
    const label = clock.speedLabel;
    speedEl.textContent = label;
    timeVal.textContent = label;
  }
  updateSpeedLabel();

  const pad = n => String(n).padStart(2, '0');

  return {
    update(fps) {
      const d = clock.getDate();
      dateEl.textContent = `${d.day} ${MONTHS[d.month - 1] || '?'} ${d.year}`;
      clockEl.textContent = `${pad(d.hours)}:${pad(d.minutes)}:${pad(d.seconds)}`;
      fpsAcc += fps;
      fpsCount++;
      if (fpsCount >= 10) {
        fpsEl.textContent = Math.round(fpsAcc / fpsCount);
        fpsAcc = 0;
        fpsCount = 0;
      }
    },
    refreshSpeed: updateSpeedLabel,
    syncSlider() {
      timeSlider.value = clock.speedIndex;
      updateSpeedLabel();
    },
  };
}

export function setupControls(clock, callbacks) {
  const pauseBtn = document.getElementById('btn-pause');
  const gravityBtn = document.getElementById('btn-gravity');
  const resetBtn = document.getElementById('btn-reset');

  pauseBtn.addEventListener('click', () => {
    clock.paused = !clock.paused;
    pauseBtn.innerHTML = clock.paused
      ? '<span class="btn-icon">▶</span><span class="btn-text">DEVAM</span>'
      : '<span class="btn-icon">❚❚</span><span class="btn-text">DURDUR</span>';
    pauseBtn.classList.toggle('active', clock.paused);
  });

  gravityBtn.addEventListener('click', () => {
    const state = callbacks.toggleGravity();
    gravityBtn.classList.toggle('active', !!state);
  });

  resetBtn.addEventListener('click', () => {
    if (callbacks.isResetting && callbacks.isResetting()) return;
    callbacks.reset();
    pauseBtn.innerHTML = '<span class="btn-icon">❚❚</span><span class="btn-text">DURDUR</span>';
    pauseBtn.classList.remove('active');
    gravityBtn.classList.remove('active');
  });
}
