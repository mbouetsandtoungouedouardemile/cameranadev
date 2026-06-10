/* ============================================================
   CAMERANADEV – premium.js
   Gestion des plans Free / Premium :
   vérification du statut, restrictions, upgrade flow
   ============================================================ */

'use strict';

// ── CONSTANTES ────────────────────────────────────────────────
const PLANS = {
  FREE: 'free',
  PREMIUM: 'premium',
};

// ── CACHE LOCAL ───────────────────────────────────────────────
let _cachedPlan = null;
let _cacheTs    = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// ── VÉRIFICATION DU PLAN ─────────────────────────────────────
/**
 * Retourne true si l'utilisateur courant est premium.
 * Utilise un cache pour éviter des appels Firestore répétés.
 */
async function isPremium() {
  const user = window.CAMERANADEV?.getCurrentUser?.();
  if (!user) return false;

  const now = Date.now();
  if (_cachedPlan && now - _cacheTs < CACHE_TTL) {
    return _cachedPlan === PLANS.PREMIUM;
  }

  try {
    const plan = await getUserPlan(user.uid);
    _cachedPlan = plan;
    _cacheTs    = now;
    return plan === PLANS.PREMIUM;
  } catch {
    return false;
  }
}

/**
 * Récupère le plan d'un utilisateur depuis Firestore.
 * @param {string} uid
 */
async function getUserPlan(uid) {
  if (!firebase?.firestore) return PLANS.FREE;
  const snap = await firebase.firestore().collection('users').doc(uid).get();
  return snap.exists ? (snap.data().plan || PLANS.FREE) : PLANS.FREE;
}

/**
 * Définit le plan d'un utilisateur (usage admin uniquement).
 * @param {string} uid
 * @param {'free'|'premium'} plan
 */
async function setUserPlan(uid, plan) {
  if (!firebase?.firestore) return;
  await firebase.firestore().collection('users').doc(uid).update({
    plan,
    planUpdatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
  // Invalider le cache
  _cachedPlan = null;
}

// ── GATING DE CONTENU PREMIUM ────────────────────────────────
/**
 * Applique les restrictions visuelles sur la page selon le plan.
 * Les éléments avec [data-premium] sont masqués pour les users Free.
 */
async function applyPremiumGating() {
  const premium = await isPremium();
  document.querySelectorAll('[data-premium]').forEach(el => {
    el.classList.toggle('premium-locked', !premium);
    el.classList.toggle('premium-unlocked', premium);
  });
  document.body.classList.toggle('is-premium', premium);
  document.body.classList.toggle('is-free', !premium);
}

/**
 * Vérifie si une feature est accessible, sinon déclenche l'upgrade flow.
 * @param {string} featureName - Nom de la feature pour le message
 * @returns {Promise<boolean>}
 */
async function requirePremium(featureName = 'cette fonctionnalité') {
  const ok = await isPremium();
  if (!ok) {
    _showUpgradePrompt(featureName);
    return false;
  }
  return true;
}

// ── UPGRADE FLOW ─────────────────────────────────────────────
function _showUpgradePrompt(featureName) {
  const lang = window.CAMERANADEV?.currentLang || 'fr';
  const msg  = lang === 'fr'
    ? `🔒 ${featureName} est réservé aux membres Premium.\nPassez à Premium pour en profiter !`
    : `🔒 ${featureName} is for Premium members only.\nUpgrade to Premium to unlock it!`;

  // TODO: remplacer par une belle modale
  const modal = document.getElementById('premiumModal');
  if (modal) {
    modal.classList.add('open');
  } else {
    alert(msg); // fallback
  }
}

/**
 * Lance le processus de paiement (à connecter à Stripe, PayDunya, etc.)
 * @param {string} planId - ID du plan Stripe/PayDunya
 */
async function startUpgrade(planId = 'premium_monthly') {
  const user = window.CAMERANADEV?.getCurrentUser?.();
  if (!user) {
    // Inviter à se connecter d'abord
    alert('Veuillez vous connecter pour souscrire à Premium.');
    return;
  }

  console.info('[PREMIUM] Démarrage upgrade pour', user.email, 'plan:', planId);

  // === TODO : intégration paiement ===
  // Option A – Stripe (recommandé international)
  // const session = await fetch('/api/create-checkout', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ uid: user.uid, planId }),
  // }).then(r => r.json());
  // window.location.href = session.url;

  // Option B – PayDunya (Afrique francophone)
  // const paydunyaUrl = await createPaydunyaInvoice(user, planId);
  // window.location.href = paydunyaUrl;

  // Placeholder
  alert(`[Demo] Redirection vers le paiement pour le plan "${planId}"`);
}

// ── PLANS DISPONIBLES ─────────────────────────────────────────
const AVAILABLE_PLANS = [
  {
    id:       'premium_monthly',
    name:     'Premium Mensuel',
    price:    5000,
    currency: 'FCFA',
    period:   'month',
    features: [
      'Accès à tous les outils',
      'Support prioritaire',
      'Sans publicités',
      'Exports illimités',
    ],
  },
  {
    id:       'premium_yearly',
    name:     'Premium Annuel',
    price:    50000,
    currency: 'FCFA',
    period:   'year',
    features: [
      'Tout du plan mensuel',
      '2 mois offerts',
      'Accès anticipé aux nouvelles fonctionnalités',
    ],
  },
];

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  PLANS,
  AVAILABLE_PLANS,
  isPremium,
  getUserPlan,
  setUserPlan,
  applyPremiumGating,
  requirePremium,
  startUpgrade,
});
