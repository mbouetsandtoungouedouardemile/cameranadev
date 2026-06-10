/* ============================================================
   CAMERANADEV – app.js
   Logique générale : chargement des composants, scroll reveal,
   canvas hero, initialisation globale
   ============================================================ */

'use strict';

// ── COMPONENT LOADER ─────────────────────────────────────────
/**
 * Charge un composant HTML via fetch() et l'injecte dans un conteneur.
 * @param {string} selector  - Sélecteur CSS du conteneur cible
 * @param {string} path      - Chemin vers le fichier HTML du composant
 */
async function loadComponent(selector, path) {
  const container = document.querySelector(selector);
  if (!container) return;
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    container.innerHTML = await res.text();
    // Déclencher un événement custom après chargement
    container.dispatchEvent(new CustomEvent('component:loaded', { bubbles: true }));
  } catch (err) {
    console.warn(`[CAMERANADEV] Composant non chargé: ${path}`, err);
  }
}

/**
 * Charge tous les composants déclarés via l'attribut data-component.
 * <div data-component="components/navbar.html"></div>
 */
async function loadAllComponents() {
  const slots = document.querySelectorAll('[data-component]');
  const promises = Array.from(slots).map(slot =>
    loadComponent(`[data-component="${slot.dataset.component}"]`, slot.dataset.component)
  );
  await Promise.all(promises);
}

// ── HERO CANVAS PARTICLES ────────────────────────────────────
function initHeroCanvas() {
  const hc = document.getElementById('hero-canvas');
  if (!hc) return;
  const hx = hc.getContext('2d');
  let W, H;

  function resize() {
    hc.width  = W = innerWidth;
    hc.height = H = innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Particules
  const HP = Array.from({ length: 80 }, () => ({
    x:  Math.random() * W,
    y:  Math.random() * H,
    vx: (Math.random() - .5) * .2,
    vy: (Math.random() - .5) * .2,
    r:  Math.random() * 1.5 + .3,
    a:  Math.random() * .22 + .05,
    p:  Math.random() * Math.PI * 2,
  }));

  (function hf() {
    requestAnimationFrame(hf);
    hx.clearRect(0, 0, W, H);
    const ac = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#F4811F';
    HP.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.p += .015;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      hx.globalAlpha = p.a * (.7 + .3 * Math.sin(p.p));
      hx.fillStyle   = ac;
      hx.beginPath();
      hx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      hx.fill();
    });
    hx.globalAlpha = 1;
  })();
}

// ── SCROLL REVEAL ────────────────────────────────────────────
function initScrollReveal() {
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') });
  }, { threshold: .1 });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
    .forEach(el => ro.observe(el));

  // Hero immédiatement visible
  document.querySelectorAll('#hero .reveal, #hero .reveal-right')
    .forEach((el, i) => setTimeout(() => el.classList.add('visible'), 80 + i * 80));
}

// ── NAVBAR STICKY ────────────────────────────────────────────
function initNavbar() {
  const navEl = document.getElementById('navbar');
  if (!navEl) return;
  window.addEventListener('scroll', () => {
    navEl.classList.toggle('scrolled', scrollY > 60);
  });
}

// ── MOBILE MENU ──────────────────────────────────────────────
function toggleMobile() {
  document.getElementById('mobileMenu')?.classList.toggle('open');
}
function closeMobile() {
  document.getElementById('mobileMenu')?.classList.remove('open');
}

// ── INITIALISATION ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Charger les composants HTML
  await loadAllComponents();

  // 2. Initialiser les modules
  initHeroCanvas();
  initScrollReveal();
  initNavbar();

  // 3. Modules optionnels (importés via index.html)
  if (typeof initTheme    === 'function') initTheme();
  if (typeof initLang     === 'function') initLang();
  if (typeof initCursor   === 'function') initCursor();
  if (typeof initCookie   === 'function') initCookie();
  if (typeof initAdSense  === 'function') initAdSense();
  if (typeof initAnalytics=== 'function') initAnalytics();

  console.info('[CAMERANADEV] Application démarrée ✓');
});

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
window.CAMERANADEV.toggleMobile = toggleMobile;
window.CAMERANADEV.closeMobile  = closeMobile;
window.CAMERANADEV.loadComponent = loadComponent;
