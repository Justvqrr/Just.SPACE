const SCOPE_TEXT = {
  'solar-system': { name: 'GÜNEŞ SİSTEMİ', scale: '10⁹ — 10¹³ m' },
  'milky-way': { name: 'SAMANYOLU', scale: '10¹³ — 10¹⁷ m' },
  'galaxy-map': { name: 'GALAKSİ HARİTASI', scale: '10¹⁷ — 10²³ m' },
  'universe-map': { name: 'EVREN HARİTASI', scale: '10²³ — 10²⁷ m' },
};

export function createScopeBanner() {
  const banner = document.getElementById('scope-banner');
  const textEl = document.getElementById('scope-banner-text');
  const scaleEl = document.getElementById('scope-banner-scale');
  let hideTimer = null;

  return {
    show(scopeName) {
      const data = SCOPE_TEXT[scopeName];
      if (!data || !banner) return;
      textEl.textContent = data.name;
      scaleEl.textContent = data.scale;
      banner.classList.add('visible');
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        banner.classList.remove('visible');
      }, 2400);
    },
  };
}
