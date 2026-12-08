export function setupModeSwitcher(onModeChange) {
  const trigger = document.getElementById('mode-trigger');
  const menu = document.getElementById('mode-menu');
  const close = document.getElementById('mode-close');

  const open = () => { menu.hidden = false; };
  const closeMenu = () => { menu.hidden = true; };

  trigger.addEventListener('click', open);
  close.addEventListener('click', closeMenu);
  menu.addEventListener('click', e => { if (e.target === menu) closeMenu(); });

  menu.querySelectorAll('.mode-card').forEach(card => {
    card.addEventListener('click', () => {
      const mode = card.dataset.mode;
      closeMenu();
      onModeChange(mode);
    });
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}
