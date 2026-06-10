/* ============================================================
   CAMERANADEV – auth.js
   Authentification Firebase : inscription, connexion,
   déconnexion, état utilisateur
   ============================================================ */

'use strict';

// ── DÉPENDANCES ───────────────────────────────────────────────
// Firebase est importé via index.html (CDN ou firebase-config.js)
// Ce fichier suppose que `window.firebase` est disponible.

// ── ÉTAT GLOBAL ───────────────────────────────────────────────
let currentUser = null;

// ── INITIALISATION DE L'ÉCOUTEUR D'ÉTAT ──────────────────────
/**
 * Démarre l'observation de l'état d'authentification Firebase.
 * À appeler après l'initialisation de Firebase (firebase-config.js).
 */
function initAuth() {
  if (typeof firebase === 'undefined' || !firebase.auth) {
    console.warn('[AUTH] Firebase non initialisé. Mode démo actif.');
    _applyAuthState(null);
    return;
  }

  firebase.auth().onAuthStateChanged(user => {
    currentUser = user;
    _applyAuthState(user);

    if (user) {
      _syncUserToFirestore(user);
      console.info('[AUTH] Connecté :', user.email);
    } else {
      console.info('[AUTH] Non connecté.');
    }
  });
}

/**
 * Applique les classes CSS selon l'état d'authentification.
 */
function _applyAuthState(user) {
  document.body.classList.toggle('logged-in', !!user);
  // Remplir les éléments affichant l'email utilisateur
  if (user) {
    document.querySelectorAll('[data-user-email]')
      .forEach(el => el.textContent = user.email);
    document.querySelectorAll('[data-user-name]')
      .forEach(el => el.textContent = user.displayName || user.email.split('@')[0]);
  }
}

// ── CONNEXION EMAIL / MOT DE PASSE ───────────────────────────
async function loginWithEmail(email, password) {
  if (!firebase?.auth) return _authError('Firebase non disponible');
  try {
    const cred = await firebase.auth().signInWithEmailAndPassword(email, password);
    return { success: true, user: cred.user };
  } catch (err) {
    return _authError(err.message, err.code);
  }
}

// ── INSCRIPTION ───────────────────────────────────────────────
async function registerWithEmail(email, password, displayName) {
  if (!firebase?.auth) return _authError('Firebase non disponible');
  try {
    const cred = await firebase.auth().createUserWithEmailAndPassword(email, password);
    if (displayName) {
      await cred.user.updateProfile({ displayName });
    }
    // Initialiser le document utilisateur dans Firestore
    await _createUserDocument(cred.user, { displayName });
    return { success: true, user: cred.user };
  } catch (err) {
    return _authError(err.message, err.code);
  }
}

// ── CONNEXION GOOGLE ─────────────────────────────────────────
async function loginWithGoogle() {
  if (!firebase?.auth) return _authError('Firebase non disponible');
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    const cred = await firebase.auth().signInWithPopup(provider);
    await _createUserDocument(cred.user, {});
    return { success: true, user: cred.user };
  } catch (err) {
    return _authError(err.message, err.code);
  }
}

// ── DÉCONNEXION ───────────────────────────────────────────────
async function logout() {
  if (!firebase?.auth) return;
  await firebase.auth().signOut();
  window.location.href = '/';
}

// ── MOT DE PASSE OUBLIÉ ───────────────────────────────────────
async function resetPassword(email) {
  if (!firebase?.auth) return _authError('Firebase non disponible');
  try {
    await firebase.auth().sendPasswordResetEmail(email);
    return { success: true };
  } catch (err) {
    return _authError(err.message, err.code);
  }
}

// ── FIRESTORE : CRÉATION DOCUMENT UTILISATEUR ────────────────
async function _createUserDocument(user, extra = {}) {
  if (!firebase?.firestore) return;
  const db   = firebase.firestore();
  const ref  = db.collection('users').doc(user.uid);
  const snap = await ref.get();

  if (!snap.exists) {
    await ref.set({
      uid:          user.uid,
      email:        user.email,
      displayName:  extra.displayName || user.displayName || '',
      photoURL:     user.photoURL || '',
      plan:         'free',           // free | premium
      createdAt:    firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin:    firebase.firestore.FieldValue.serverTimestamp(),
      isAdmin:      false,
    });
  }
}

// ── FIRESTORE : MISE À JOUR DERNIÈRE CONNEXION ────────────────
async function _syncUserToFirestore(user) {
  if (!firebase?.firestore) return;
  try {
    await firebase.firestore().collection('users').doc(user.uid).update({
      lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (_) { /* doc peut ne pas exister encore */ }
}

// ── HELPER ERREUR ─────────────────────────────────────────────
function _authError(message, code = 'unknown') {
  console.error('[AUTH]', code, message);
  return { success: false, error: message, code };
}

// ── GETTER UTILISATEUR COURANT ────────────────────────────────
function getCurrentUser() { return currentUser; }

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  initAuth,
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  logout,
  resetPassword,
  getCurrentUser,
});
