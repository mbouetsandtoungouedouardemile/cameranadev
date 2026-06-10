/* ============================================================
   CAMERANADEV – analytics.js
   Google Analytics 4 + événements personnalisés
   ============================================================ */

'use strict';

// ── CONFIGURATION ─────────────────────────────────────────────
const ANALYTICS_CONFIG = {
  // Remplacer par votre vrai Measurement ID GA4 (format: G-XXXXXXXXXX)
  measurementId: 'G-XXXXXXXXXX',
  // Activer le mode debug en développement
  debugMode: window.location.hostname === 'localhost',
};

// ── ÉTAT ──────────────────────────────────────────────────────
let _analyticsEnabled = false;
let _gaLoaded = false;

// ── CHARGEMENT DE GA4 ─────────────────────────────────────────
function loadGA4() {
  if (_gaLoaded) return;

  // Script gtag.js
  const script   = document.createElement('script');
  script.async   = true;
  script.src     = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_CONFIG.measurementId}`;
  document.head.appendChild(script);

  // Initialisation
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ANALYTICS_CONFIG.measurementId, {
    debug_mode: ANALYTICS_CONFIG.debugMode,
    anonymize_ip: true,             // conformité RGPD
    cookie_flags: 'SameSite=None;Secure',
  });

  _gaLoaded = true;
  console.info('[ANALYTICS] GA4 chargé ✓ ID:', ANALYTICS_CONFIG.measurementId);
}

// ── INITIALISATION ────────────────────────────────────────────
function initAnalytics() {
  // Respecter le consentement cookie
  const consent = localStorage.getItem('cookieChoice');
  if (consent !== 'accepted') {
    console.info('[ANALYTICS] Pas de consentement – analytics désactivées.');
    return;
  }
  _analyticsEnabled = true;
  loadGA4();
}

// ── ÉVÉNEMENTS PERSONNALISÉS ─────────────────────────────────
/**
 * Envoie un événement GA4.
 * @param {string} eventName
 * @param {Object} params
 */
function trackEvent(eventName, params = {}) {
  if (!_analyticsEnabled || !window.gtag) return;
  window.gtag('event', eventName, params);
  if (ANALYTICS_CONFIG.debugMode) {
    console.debug('[ANALYTICS] Event:', eventName, params);
  }
}

// Événements prédéfinis CAMERANADEV
const track = {
  pageView:         (page)         => trackEvent('page_view', { page_title: page }),
  ctaClick:         (cta, section) => trackEvent('cta_click',        { cta_name: cta, section }),
  productView:      (product)      => trackEvent('view_item',         { item_name: product }),
  downloadClick:    (product, store) => trackEvent('download_click',  { product, store }),
  contactFormSend:  ()             => trackEvent('form_submit',       { form_name: 'contact' }),
  legalOpen:        (doc)          => trackEvent('legal_open',        { document: doc }),
  themeSwitch:      (theme)        => trackEvent('theme_switch',      { theme }),
  langSwitch:       (lang)         => trackEvent('language_switch',   { language: lang }),
  premiumClick:     ()             => trackEvent('premium_click',     {}),
  premiumConvert:   (plan)         => trackEvent('purchase',          { item_name: plan, currency: 'XAF' }),
  loginSuccess:     (method)       => trackEvent('login',             { method }),
  registerSuccess:  (method)       => trackEvent('sign_up',          { method }),
};

// ── AUTO-TRACKING DES INTERACTIONS ───────────────────────────
function initAutoTracking() {
  // Boutons Play Store
  document.querySelectorAll('.btn-store-play').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = btn.closest('[data-product]')?.dataset.product || 'unknown';
      track.downloadClick(product, 'play_store');
    });
  });

  // Boutons Web / Démo
  document.querySelectorAll('.btn-store:not(.btn-store-play)').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = btn.closest('[data-product]')?.dataset.product || 'unknown';
      track.downloadClick(product, 'web');
    });
  });

  // CTA Hero
  document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
    btn.addEventListener('click', () => {
      track.ctaClick(btn.textContent.trim(), 'hero');
    });
  });

  // Changement de langue
  document.getElementById('btn-fr')?.addEventListener('click', () => track.langSwitch('fr'));
  document.getElementById('btn-en')?.addEventListener('click', () => track.langSwitch('en'));

  // Changement de thème
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => track.themeSwitch(dot.dataset.theme));
  });
}

// ── ACTIVATION APRÈS CONSENTEMENT ────────────────────────────
document.addEventListener('cookieAccepted', () => {
  initAnalytics();
  initAutoTracking();
});

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  initAnalytics,
  trackEvent,
  track,
  initAutoTracking,
  ANALYTICS_CONFIG,
});
