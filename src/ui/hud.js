const MONTHS = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];

export function setupHUD(clock) {
  const dateEl = document.getElementById('readout-date');
  const speedEl = document.getElementById('readout-speed');
  const fpsEl = document.getElementById('readout-fps');
  const timeSlider = document.getElementById('time-slider');
  const timeVal = document.getElementById('time-val');

  let fpsAcc = 0;
  let fpsCount = 0;

  timeSlider.addEventListener('input', e => {
    clock.speedIndex = Number(e.target.value);
    updateSpeedLabel();
  });

  function updateSpeedLabel() {
    const label = clock.speedLabel;
    speedEl.textContent = label;
    timeVal.textContent = label;
  }

  updateSpeedLabel();

  return {
    update(fps) {
      const d = clock.getDate();
      dateEl.textContent = `${d.day} ${MONTHS[d.month - 1] || '?'} ${d.year}`;

      fpsAcc += fps;
      fpsCount++;
      if (fpsCount >= 10) {
        fpsEl.textContent = Math.round(fpsAcc / fpsCount);
        fpsAcc = 0;
        fpsCount = 0;
      }
    },
    refreshSpeed: updateSpeedLabel,
  };
}
