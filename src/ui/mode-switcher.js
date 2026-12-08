export function setupModeSwitcher(onModeChange) {
  const trigger = document.getElementById('mode-trigger');
  const menu = document.getElementById('mode-menu');
  const close = document.getElementById('mode-close');

  const open = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('visible'));
  };

  const closeMenu = () => {
    menu.classList.remove('visible');
    setTimeout(() => { menu.hidden = true; }, 350);
  };

  trigger.addEventListener('click', open);
  close.addEventListener('click', closeMenu);
  menu.addEventListener('click', e => { if (e.target === menu) closeMenu(); });

  menu.querySelectorAll('.mode-card').forEach(card => {
    card.addEventListener('click', () => {
      const mode = card.dataset.mode;
      closeMenu();
      setTimeout(() => onModeChange(mode), 200);
    });
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) closeMenu();
  });
}
