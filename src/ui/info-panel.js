export function setupInfoPanel() {
  const panel = document.getElementById('info-panel');
  const body = document.getElementById('info-body');
  const close = document.getElementById('info-close');

  close.addEventListener('click', () => { panel.hidden = true; });

  return {
    show(info) {
      if (!info) return;
      let html = `<h2>${info.name}</h2>`;
      if (info.subtitle) html += `<div class="info-subtitle">${info.subtitle}</div>`;
      if (info.stats) {
        for (const [k, v] of Object.entries(info.stats)) {
          html += `<div class="info-stat"><span class="stat-label">${k}</span><span class="stat-value">${v}</span></div>`;
        }
      }
      if (info.desc) html += `<div class="info-desc">${info.desc}</div>`;
      body.innerHTML = html;
      panel.hidden = false;
    },
    hide() {
      panel.hidden = true;
    },
  };
}
