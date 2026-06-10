# CAMERANADEV – Site Web Officiel

> Studio africain de développement mobile & web · Code. Culture. Africa.

---

## 📁 Structure du projet

```
cameranadev/
│
├── index.html              ← Page principale (HTML allégé)
├── admin.html              ← Dashboard administrateur
│
├── css/
│   ├── style.css           ← Styles globaux + thèmes dark/light
│   ├── responsive.css      ← Media queries mobile/tablette/print
│   └── admin.css           ← Styles du dashboard admin
│
├── js/
│   ├── app.js              ← Logique générale (loader, canvas, scroll reveal)
│   ├── ui.js               ← Interface (thème, langue, curseur, cookie, modales)
│   ├── auth.js             ← Authentification Firebase
│   ├── premium.js          ← Gestion plans Free / Premium
│   ├── admin.js            ← Dashboard admin (stats, users, contacts)
│   ├── adsense.js          ← Google AdSense (pub ca-pub-8689487781362951)
│   └── analytics.js        ← Google Analytics 4
│
├── firebase/
│   └── firebase-config.js  ← Configuration Firebase (clés à renseigner)
│
├── components/
│   ├── navbar.html         ← Barre de navigation (logo inclus en base64)
│   ├── hero.html           ← Section Hero
│   ├── footer.html         ← Pied de page + AdSense slot 4
│   └── modal.html          ← Modales légales + cookie banner
│
├── assets/
│   ├── images/             ← Images optimisées (hors base64)
│   ├── icons/              ← favicon.png, app icons
│   └── videos/             ← Vidéos (future use)
│
└── README.md               ← Ce fichier
```

---

## 🚀 Démarrage rapide (développement local)

### Option A – Serveur HTTP simple (recommandé)

```bash
# Python 3
cd cameranadev/
python3 -m http.server 8080
# → http://localhost:8080
```

```bash
# Node.js (npx)
npx serve .
# → http://localhost:3000
```

### Option B – VS Code Live Server

Installer l'extension **Live Server** (Ritwick Dey), puis clic droit sur `index.html` → *Open with Live Server*.

> ⚠️ **Important** : Le chargement des composants (`fetch()` dans `app.js`) nécessite un serveur HTTP. L'ouverture directe du fichier `index.html` (protocole `file://`) désactivera le chargement dynamique des composants.

---

## ⚙️ Configuration Firebase

### 1. Créer un projet Firebase

1. Aller sur [console.firebase.google.com](https://console.firebase.google.com)
2. Créer un projet → nom : `cameranadev`
3. Activer **Authentication** (Email/Password + Google)
4. Activer **Firestore** (mode production)
5. Aller dans Paramètres → Ajouter une application Web

### 2. Renseigner les clés

Ouvrir `firebase/firebase-config.js` et remplacer :

```javascript
const FIREBASE_CONFIG = {
  apiKey:            'AIzaSy-VOTRE-CLE-API',       // ← remplacer
  authDomain:        'cameranadev.firebaseapp.com',  // ← remplacer
  projectId:         'cameranadev',                  // ← remplacer
  storageBucket:     'cameranadev.appspot.com',      // ← remplacer
  messagingSenderId: '000000000000',                 // ← remplacer
  appId:             '1:xxx:web:xxx',               // ← remplacer
  measurementId:     'G-XXXXXXXXXX',               // ← optionnel (Analytics)
};
```

### 3. Règles Firestore

Dans la console Firebase → Firestore → Règles :

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{uid} {
      allow read:   if request.auth.uid == uid || isAdmin();
      allow create: if request.auth.uid == uid;
      allow update: if request.auth.uid == uid || isAdmin();
    }

    match /contacts/{id} {
      allow create: if true;
      allow read, update, delete: if isAdmin();
    }

    function isAdmin() {
      return request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
  }
}
```

---

## 📡 Déploiement sur Netlify

### Méthode 1 – Glisser-déposer (le plus simple)

1. Aller sur [netlify.com](https://netlify.com) → Créer un compte
2. Depuis le dashboard → **"Add new site"** → **"Deploy manually"**
3. Glisser-déposer le dossier `cameranadev/` dans la zone de dépôt
4. Votre site est en ligne ! Exemple : `https://cameranadev.netlify.app`

### Méthode 2 – Via GitHub (recommandé pour CI/CD)

Voir section *Déploiement via GitHub* ci-dessous.

### Variables d'environnement Netlify

Dans Netlify → Site Settings → Environment Variables, ajouter :

| Variable | Valeur |
|---|---|
| `FIREBASE_API_KEY` | Votre clé API Firebase |
| `GA_MEASUREMENT_ID` | Votre ID Google Analytics |

---

## 🐙 Déploiement via GitHub

### 1. Initialiser le dépôt Git

```bash
cd cameranadev/
git init
git add .
git commit -m "feat: CAMERANADEV v1.0 – architecture modulaire"
```

### 2. Créer le dépôt sur GitHub

1. Aller sur [github.com](https://github.com) → New repository
2. Nom : `cameranadev-web`
3. Visibilité : **Private** (recommandé – clés Firebase dans le code)

```bash
git remote add origin https://github.com/VOTRE_USERNAME/cameranadev-web.git
git branch -M main
git push -u origin main
```

### 3. Connecter Netlify à GitHub

1. Netlify → **Add new site** → **Import an existing project**
2. Choisir **GitHub** → Autoriser Netlify
3. Sélectionner le dépôt `cameranadev-web`
4. Branch : `main` | Build command : *(vide)* | Publish directory : `.`
5. **Deploy site**

Chaque `git push` sur `main` déclenche un redéploiement automatique.

### Fichier `.gitignore` (créer à la racine)

```gitignore
# Secrets (ne JAMAIS committer)
.env
.env.local

# OS
.DS_Store
Thumbs.db

# Editor
.vscode/
.idea/

# Logs
*.log
```

---

## 💰 Google AdSense

**Publisher ID déjà configuré** : `ca-pub-8689487781362951`

Les slots AdSense sont déclarés dans `js/adsense.js`. Remplacer les IDs de slots fictifs par les vrais depuis votre console AdSense :

```javascript
slots: {
  leaderboard1: '1111111111',  // ← remplacer par l'ID réel
  rectangle:    '2222222222',  // ← remplacer
  leaderboard2: '3333333333',  // ← remplacer
  footer:       '4444444444',  // ← remplacer
},
```

Pour récupérer vos IDs : [Google AdSense](https://www.google.com/adsense) → **Annonces** → **Par unité d'annonce**.

---

## 📊 Google Analytics 4

Dans `js/analytics.js`, remplacer :

```javascript
measurementId: 'G-XXXXXXXXXX',  // ← votre ID GA4
```

Pour récupérer votre ID : [Google Analytics](https://analytics.google.com) → Admin → Flux de données → copier l'ID de mesure.

---

## ⭐ Système Premium

Architecture définie dans `js/premium.js`. Les plans disponibles :

| Plan | Prix | Durée |
|---|---|---|
| Premium Mensuel | 5 000 FCFA | 1 mois |
| Premium Annuel | 50 000 FCFA | 1 an |

Pour intégrer le paiement, connecter à :
- **Stripe** (international) : via webhook Netlify Function
- **PayDunya** (Afrique francophone) : API directe

---

## 🛡️ Dashboard Admin

Accès : `https://cameranadev.netlify.app/admin.html`

Pour accéder au dashboard :
1. Créer un compte utilisateur normal
2. Dans Firestore → `users/{uid}` → mettre `isAdmin: true`
3. Se connecter → accès automatique au dashboard

---

## 🗂️ Schéma Firestore

```
/users/{uid}
  uid, email, displayName, plan (free|premium),
  isAdmin, isBanned, createdAt, lastLogin

/contacts/{id}
  firstName, lastName, email, projectType,
  message, createdAt, read

/analytics/{id}
  event, uid, params, timestamp
```

---

## 🎨 Personnalisation

### Modifier le thème

Variables CSS dans `css/style.css` :

```css
:root {
  --accent:   #F4811F;  /* Orange CAMERANADEV */
  --accent2:  #FFB300;  /* Or */
  --accent3:  #C0392B;  /* Rouge */
  --bg:       #080C14;  /* Fond dark */
}
```

### Ajouter un produit

Dans `index.html`, section `#produits`, dupliquer un bloc `.prod-item` et adapter :
- `data-product="nom-produit"`
- Image (base64 ou URL)
- Textes `data-fr` / `data-en`

### Modifier le formulaire de contact

Le formulaire envoie vers **Formspree** : `https://formspree.io/f/mzdoanov` → `esandtoungou@gmail.com`.

---

## 🌍 Localisation

Le site est **bilingue FR/EN** via le système de `data-fr` / `data-en` :

```html
<p data-fr="Texte en français" data-en="English text">Texte en français</p>
```

Ajouter une langue : modifier `js/ui.js` → `setLang()`.

---

## 📦 Dépendances externes (CDN)

| Lib | Version | Usage |
|---|---|---|
| Google Fonts | latest | Bebas Neue, Crimson Pro, Rajdhani |
| Firebase Compat | 9.22.0 | Auth + Firestore |
| Formspree | - | Formulaire de contact |
| Google AdSense | - | Monétisation |

Aucune dépendance npm – JavaScript vanilla pur.

---

## 📝 Checklist de mise en production

- [ ] Remplacer les clés Firebase dans `firebase/firebase-config.js`
- [ ] Remplacer l'ID GA4 dans `js/analytics.js`
- [ ] Remplacer les IDs de slots AdSense dans `js/adsense.js`
- [ ] Vérifier que le formulaire Formspree est actif
- [ ] Configurer les règles Firestore
- [ ] Ajouter `favicon.png` dans `assets/icons/`
- [ ] Tester sur mobile (responsive)
- [ ] Tester les thèmes dark/light
- [ ] Tester le formulaire de contact
- [ ] Vérifier la conformité RGPD (cookie banner OK)
- [ ] Activer HTTPS sur Netlify (automatique)

---

## 🤝 Contact

**CAMERANADEV** – Studio africain de développement mobile & web

📧 esandtoungou@gmail.com  
🌍 Africa  
🔗 cameranadev.netlify.app

---

*© 2025 CAMERANADEV · Tous droits réservés · Code. Culture. Africa. 🌍*
