/* ============================================================
   CAMERANADEV – firebase/firebase-config.js
   Configuration et initialisation Firebase
   Remplacer les placeholders par vos vraies valeurs
   depuis la console Firebase : console.firebase.google.com
   ============================================================ */

'use strict';

// ── CONFIGURATION FIREBASE ────────────────────────────────────
// ⚠️  NE PAS committer ce fichier avec de vraies clés en production.
//     Utilisez des variables d'environnement (Netlify env vars) ou
//     un fichier .env + un bundler (Vite, Webpack).

const FIREBASE_CONFIG = {
  apiKey:            'AIzaSy-VOTRE-CLE-API',           // remplacer
  authDomain:        'cameranadev.firebaseapp.com',     // remplacer
  projectId:         'cameranadev',                     // remplacer
  storageBucket:     'cameranadev.appspot.com',         // remplacer
  messagingSenderId: '000000000000',                    // remplacer
  appId:             '1:000000000000:web:abcdef123456', // remplacer
  measurementId:     'G-XXXXXXXXXX',                   // optionnel, Analytics
};

// ── INITIALISATION ────────────────────────────────────────────
let _app       = null;
let _auth      = null;
let _firestore = null;
let _storage   = null;

function initFirebase() {
  // Éviter la double initialisation
  if (typeof firebase === 'undefined') {
    console.error('[FIREBASE] SDK non chargé. Ajouter le CDN dans index.html.');
    return;
  }

  if (!firebase.apps.length) {
    _app = firebase.initializeApp(FIREBASE_CONFIG);
  } else {
    _app = firebase.apps[0];
  }

  _auth      = firebase.auth();
  _firestore = firebase.firestore();
  _storage   = firebase.storage ? firebase.storage() : null;

  // Persistance locale de la session
  _auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

  // Émulateurs locaux (développement uniquement)
  if (window.location.hostname === 'localhost') {
    // Décommentez pour utiliser les Firebase Emulators
    // _auth.useEmulator('http://localhost:9099');
    // _firestore.useEmulator('localhost', 8080);
    console.info('[FIREBASE] Mode développement (localhost)');
  }

  console.info('[FIREBASE] Initialisé ✓ projet:', FIREBASE_CONFIG.projectId);

  // Déclencher l'init Auth
  if (typeof window.CAMERANADEV?.initAuth === 'function') {
    window.CAMERANADEV.initAuth();
  }
}

// ── ACCÈS AUX SERVICES ───────────────────────────────────────
const getAuth      = () => _auth;
const getFirestore = () => _firestore;
const getStorage   = () => _storage;

// ── SCHÉMA FIRESTORE (documentation) ─────────────────────────
/**
 * COLLECTIONS FIRESTORE :
 *
 * /users/{uid}
 *   - uid:          string
 *   - email:        string
 *   - displayName:  string
 *   - photoURL:     string
 *   - plan:         'free' | 'premium'
 *   - isAdmin:      boolean
 *   - isBanned:     boolean
 *   - createdAt:    Timestamp
 *   - lastLogin:    Timestamp
 *   - planUpdatedAt: Timestamp
 *
 * /contacts/{id}
 *   - firstName:    string
 *   - lastName:     string
 *   - email:        string
 *   - projectType:  string
 *   - message:      string
 *   - createdAt:    Timestamp
 *   - read:         boolean
 *
 * /analytics/{id}
 *   - event:        string
 *   - uid:          string | null
 *   - params:       Object
 *   - timestamp:    Timestamp
 *
 * RÈGLES DE SÉCURITÉ FIRESTORE (à configurer dans la console) :
 *
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *
 *     // Utilisateurs : lecture propre doc + admin tout
 *     match /users/{uid} {
 *       allow read:   if request.auth.uid == uid || isAdmin();
 *       allow create: if request.auth.uid == uid;
 *       allow update: if request.auth.uid == uid
 *                     || isAdmin();
 *     }
 *
 *     // Contacts : création publique, lecture admin
 *     match /contacts/{id} {
 *       allow create: if true;
 *       allow read, update, delete: if isAdmin();
 *     }
 *
 *     // Helper
 *     function isAdmin() {
 *       return request.auth != null &&
 *              get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
 *     }
 *   }
 * }
 */

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  initFirebase,
  getAuth,
  getFirestore,
  getStorage,
  FIREBASE_CONFIG,
});

// Auto-init quand le SDK Firebase est disponible
if (document.readyState !== 'loading') {
  initFirebase();
} else {
  document.addEventListener('DOMContentLoaded', initFirebase);
}
