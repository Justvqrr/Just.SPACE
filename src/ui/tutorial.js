const STORAGE_KEY = 'justspace_tutorial_dismissed';

function detectMobile() {
  return /Android|iPhone|iPad|iPod|Mobile|Touch/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && window.innerWidth < 900);
}

function buildPCContent() {
  return `
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="mouse-demo">
          <div class="mouse-body"></div>
          <div class="mouse-dot"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>SOL TIK + SÜRÜKLE</strong>
        <span>Kamerayı döndürür — sahneyi her açıdan gör.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="mouse-demo">
          <div class="mouse-body" style="border-color:#ff00c8"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>SAĞ TIK + SÜRÜKLE</strong>
        <span>Kamerayı kaydırır — sahne boyunca hareket et.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="wheel-demo">
          <div class="wheel-arrow"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>TEKERLEK</strong>
        <span>Yakınlaştır / uzaklaştır — ölçekleri keşfet.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="planet-demo"></div>
      </div>
      <div class="tutorial-text">
        <strong>GEZEGEN TIKLAMA</strong>
        <span>Bir gezegene tıkla → iç yapısını gör, katmanlara ayır.</span>
      </div>
    </div>
  `;
}

function buildMobileContent() {
  return `
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="finger-demo">
          <div class="finger-dot"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>TEK PARMAK SÜRÜKLE</strong>
        <span>Kamerayı döndürür — sahneyi her açıdan gör.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="pinch-demo">
          <div class="pinch-dot pinch-dot-1"></div>
          <div class="pinch-dot pinch-dot-2"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>2 PARMAK YAKINLAŞTIR / UZAKLAŞTIR</strong>
        <span>Yakınlaştır / uzaklaştır — ölçekleri keşfet.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="finger-demo">
          <div class="finger-dot" style="background:#00f0ff;box-shadow:0 0 10px #00f0ff"></div>
          <div class="finger-dot" style="background:#ff00c8;box-shadow:0 0 10px #ff00c8;animation-delay:0.5s"></div>
        </div>
      </div>
      <div class="tutorial-text">
        <strong>2 PARMAK SÜRÜKLE</strong>
        <span>Kamerayı kaydırır — sahne boyunca hareket et.</span>
      </div>
    </div>
    <div class="tutorial-item">
      <div class="tutorial-icon">
        <div class="planet-demo"></div>
      </div>
      <div class="tutorial-text">
        <strong>GEZEGEN DOKUNMA</strong>
        <span>Bir gezegene dokun → iç yapısını gör, katmanlara ayır.</span>
      </div>
    </div>
  `;
}

export function setupTutorial() {
  const tutorial = document.getElementById('tutorial');
  const closeBtn = document.getElementById('tutorial-close');
  const okBtn = document.getElementById('tutorial-ok');
  const body = document.getElementById('tutorial-body');
  const helpIcon = document.getElementById('help-icon');

  if (!tutorial || !body) return { show: () => {}, hide: () => {} };

  const isMobile = detectMobile();
  body.innerHTML = isMobile ? buildMobileContent() : buildPCContent();

  const show = () => {
    tutorial.hidden = false;
    requestAnimationFrame(() => tutorial.classList.add('visible'));
  };

  const hide = () => {
    tutorial.classList.remove('visible');
    setTimeout(() => { tutorial.hidden = true; }, 400);
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  };

  closeBtn.addEventListener('click', hide);
  okBtn.addEventListener('click', hide);
  helpIcon.addEventListener('click', show);

  let dismissed = false;
  try { dismissed = sessionStorage.getItem(STORAGE_KEY) === '1'; } catch (e) {}
  if (!dismissed) {
    setTimeout(show, 900);
  }

  return { show, hide };
}
