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
    callbacks.reset();
    pauseBtn.innerHTML = '<span class="btn-icon">❚❚</span><span class="btn-text">DURDUR</span>';
    pauseBtn.classList.remove('active');
    gravityBtn.classList.remove('active');
  });
}
