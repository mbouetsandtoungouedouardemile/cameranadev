/* ============================================================
   CAMERANADEV – adsense.js
   Gestion Google AdSense : chargement, slots, RGPD
   Publisher ID : ca-pub-8689487781362951
   ============================================================ */

'use strict';

// ── CONFIGURATION ─────────────────────────────────────────────
const ADSENSE_CONFIG = {
  publisherId: 'ca-pub-8689487781362951',
  // Slots AdSense – à remplacer par les vrais IDs depuis la console AdSense
  slots: {
    leaderboard1: '1111111111',  // Hero → About  (728×90)
    rectangle:    '2222222222',  // Services → Products (336×280)
    leaderboard2: '3333333333',  // Products → Tech (responsive)
    footer:       '4444444444',  // Footer (responsive)
  },
  // Désactiver les pubs si l'utilisateur est premium
  disableForPremium: true,
};

// ── ÉTAT ──────────────────────────────────────────────────────
let _adsEnabled = false;
let _scriptLoaded = false;

// ── CHARGEMENT DU SCRIPT ADSENSE ─────────────────────────────
/**
 * Charge le script AdSense de façon asynchrone et non bloquante.
 * Respecte le consentement cookie.
 */
function loadAdSenseScript() {
  if (_scriptLoaded) return;
  const script  = document.createElement('script');
  script.async  = true;
  script.src    = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CONFIG.publisherId}`;
  script.crossOrigin = 'anonymous';
  script.onload = () => {
    _scriptLoaded = true;
    console.info('[ADSENSE] Script chargé ✓');
    pushAllSlots();
  };
  script.onerror = () => console.warn('[ADSENSE] Échec du chargement du script.');
  document.head.appendChild(script);
}

// ── INITIALISATION ADSENSE ────────────────────────────────────
/**
 * Démarre AdSense si le consentement a été donné et que l'utilisateur
 * n'est pas premium.
 */
async function initAdSense() {
  // Vérifier le consentement cookie
  const consent = localStorage.getItem('cookieChoice');
  if (consent !== 'accepted') {
    console.info('[ADSENSE] Pas de consentement – publicités désactivées.');
    return;
  }

  // Vérifier si premium (pas de pubs)
  if (ADSENSE_CONFIG.disableForPremium) {
    const premium = await (window.CAMERANADEV?.isPremium?.() ?? Promise.resolve(false));
    if (premium) {
      console.info('[ADSENSE] Utilisateur Premium – publicités désactivées.');
      _hideAllSlots();
      return;
    }
  }

  _adsEnabled = true;
  loadAdSenseScript();
}

// ── PUSH DES SLOTS ────────────────────────────────────────────
function pushAllSlots() {
  if (!_adsEnabled) return;
  const slots = document.querySelectorAll('.adsbygoogle');
  slots.forEach(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn('[ADSENSE] Erreur push slot :', e.message);
    }
  });
}

// ── PAUSE / REPRISE ───────────────────────────────────────────
function pauseAds() {
  _adsEnabled = false;
  _hideAllSlots();
  console.info('[ADSENSE] Publicités mises en pause.');
}

function resumeAds() {
  _adsEnabled = true;
  _showAllSlots();
  if (!_scriptLoaded) loadAdSenseScript();
  else pushAllSlots();
}

function _hideAllSlots() {
  document.querySelectorAll('.ad-wrap, .ad-wrap-mid, .ad-slot').forEach(el => {
    el.style.display = 'none';
  });
}

function _showAllSlots() {
  document.querySelectorAll('.ad-wrap, .ad-wrap-mid').forEach(el => {
    el.style.display = '';
  });
  document.querySelectorAll('.ad-slot').forEach(el => {
    el.style.display = 'flex';
  });
}

// ── CRÉATION DYNAMIQUE D'UN SLOT ─────────────────────────────
/**
 * Crée et insère dynamiquement un slot AdSense dans un conteneur.
 * @param {string} containerId  - ID du conteneur DOM
 * @param {string} slotKey      - Clé dans ADSENSE_CONFIG.slots
 * @param {string} format       - 'auto' | 'horizontal' | 'rectangle'
 */
function insertSlot(containerId, slotKey, format = 'auto') {
  if (!_adsEnabled) return;
  const container = document.getElementById(containerId);
  if (!container) return;

  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.cssText = 'display:block';
  ins.dataset.adClient   = ADSENSE_CONFIG.publisherId;
  ins.dataset.adSlot     = ADSENSE_CONFIG.slots[slotKey] || '0000000000';
  ins.dataset.adFormat   = format;
  ins.dataset.fullWidthResponsive = 'true';
  container.appendChild(ins);

  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  } catch (e) {
    console.warn('[ADSENSE] Erreur insert slot :', e.message);
  }
}

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  initAdSense,
  pauseAds,
  resumeAds,
  insertSlot,
  ADSENSE_CONFIG,
});

// S'abonner à l'événement cookieChoice
document.addEventListener('cookieAccepted', initAdSense);
