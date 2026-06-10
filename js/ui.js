/* ============================================================
   CAMERANADEV – ui.js
   Interface utilisateur : thème, langue, curseur,
   cookie banner, modales légales
   ============================================================ */

'use strict';

// ── THEME SYSTEM ─────────────────────────────────────────────
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme', t);
  // Mise à jour des indicateurs visuels
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.classList.toggle('active', dot.dataset.theme === t);
  });
  // Exposer le thème courant
  window.CAMERANADEV = window.CAMERANADEV || {};
  window.CAMERANADEV.currentTheme = t;
}

function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  setTheme(saved);
  // Associer les dots dynamiquement
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => setTheme(dot.dataset.theme));
  });
}

// ── LANGUAGE SYSTEM ──────────────────────────────────────────
let currentLang = localStorage.getItem('lang') || 'fr';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  document.documentElement.setAttribute('data-lang', lang);

  document.getElementById('btn-fr')?.classList.toggle('active', lang === 'fr');
  document.getElementById('btn-en')?.classList.toggle('active', lang === 'en');

  // Mettre à jour tous les éléments bilingues
  document.querySelectorAll('[data-fr],[data-en]').forEach(el => {
    const val = el.getAttribute('data-' + lang);
    if (!val) return;
    if (val.includes('<br>'))                          el.innerHTML  = val;
    else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = val;
    else if (el.tagName === 'OPTION')                 el.textContent = val;
    else if (el.tagName === 'BUTTON')                 el.textContent = val;
    else                                               el.textContent = val;
  });

  // Placeholders spéciaux
  document.querySelectorAll('[data-placeholder-fr]').forEach(el => {
    el.placeholder = el.getAttribute('data-placeholder-' + lang) || '';
  });

  window.CAMERANADEV = window.CAMERANADEV || {};
  window.CAMERANADEV.currentLang = lang;
}

function initLang() {
  setLang(currentLang);
}

// ── CUSTOM CURSOR ─────────────────────────────────────────────
function initCursor() {
  const cur  = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  if (!cur || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top  = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  // Effet sur les éléments interactifs
  document.querySelectorAll(
    'a, button, .ctrl-btn, .theme-dot, .btn-primary, ' +
    '.btn-outline, .form-submit, .btn-store, .legal-close, .nav-burger'
  ).forEach(el => {
    el.addEventListener('mouseenter', () => {
      cur.style.width  = '20px'; cur.style.height  = '20px';
      ring.style.width = '50px'; ring.style.height = '50px';
    });
    el.addEventListener('mouseleave', () => {
      cur.style.width  = '12px'; cur.style.height  = '12px';
      ring.style.width = '36px'; ring.style.height = '36px';
    });
  });
}

// ── COOKIE BANNER ─────────────────────────────────────────────
function initCookie() {
  if (!localStorage.getItem('cookieChoice')) {
    setTimeout(() => {
      document.getElementById('cookieBanner')?.classList.add('show');
    }, 1800);
  }
}

function cookieChoice(accepted) {
  localStorage.setItem('cookieChoice', accepted ? 'accepted' : 'refused');
  const banner = document.getElementById('cookieBanner');
  if (banner) banner.style.transform = 'translateY(100%)';

  // Si refusé, on pourrait désactiver AdSense (via adsense.js)
  if (!accepted && typeof window.CAMERANADEV?.pauseAds === 'function') {
    window.CAMERANADEV.pauseAds();
  }
}

// ── LEGAL MODALS ─────────────────────────────────────────────
const legalData = {
  privacy: {
    fr: {
      title: 'Politique de Confidentialité',
      body: `
        <h3>1. Responsable du traitement</h3>
        <p>CAMERANADEV, studio de développement logiciel africain. Contact : esandtoungou@gmail.com</p>
        <h3>2. Données collectées</h3>
        <p>Lors de l'utilisation du formulaire de contact, nous collectons : prénom, nom, adresse email,
        type de projet et message. Ces données sont transmises via Formspree à notre email professionnel.</p>
        <h3>3. Finalité du traitement</h3>
        <p>Les données collectées sont utilisées exclusivement pour répondre à vos demandes.
        Elles ne sont jamais vendues ni cédées à des tiers.</p>
        <h3>4. Durée de conservation</h3>
        <p>Vos données sont conservées pendant une durée maximale de 12 mois.</p>
        <h3>5. Cookies et publicités</h3>
        <p>Ce site utilise Google AdSense. Gérez vos préférences sur
        <a href="https://adssettings.google.com" target="_blank" style="color:var(--accent)">adssettings.google.com</a>.</p>
        <h3>6. Vos droits</h3>
        <p>Droit d'accès, rectification et suppression : esandtoungou@gmail.com</p>`
    },
    en: {
      title: 'Privacy Policy',
      body: `
        <h3>1. Data Controller</h3>
        <p>CAMERANADEV, African software development studio. Contact: esandtoungou@gmail.com</p>
        <h3>2. Data Collected</h3>
        <p>When using the contact form, we collect: first name, last name, email address, project type
        and message. This data is transmitted via Formspree to our professional email.</p>
        <h3>3. Purpose of Processing</h3>
        <p>Collected data is used exclusively to respond to your requests. It is never sold or shared.</p>
        <h3>4. Retention Period</h3>
        <p>Your data is retained for a maximum of 12 months after your last contact.</p>
        <h3>5. Cookies & Advertising</h3>
        <p>This site uses Google AdSense. Manage your preferences at
        <a href="https://adssettings.google.com" target="_blank" style="color:var(--accent)">adssettings.google.com</a>.</p>
        <h3>6. Your Rights</h3>
        <p>Right to access, correct and delete your data: esandtoungou@gmail.com</p>`
    }
  },
  terms: {
    fr: {
      title: "Conditions Générales d'Utilisation",
      body: `
        <h3>1. Objet</h3>
        <p>Les présentes CGU régissent l'accès et l'utilisation du site internet CAMERANADEV.</p>
        <h3>2. Acceptation</h3>
        <p>En accédant à ce site, vous acceptez sans réserve les présentes CGU.</p>
        <h3>3. Propriété intellectuelle</h3>
        <p>L'ensemble des contenus (textes, images, logo, design, code) sont la propriété exclusive
        de CAMERANADEV. Toute reproduction sans autorisation est interdite.</p>
        <h3>4. Publicités</h3>
        <p>Ce site affiche des publicités via Google AdSense. CAMERANADEV n'est pas responsable
        du contenu des annonces.</p>
        <h3>5. Droit applicable</h3>
        <p>Les présentes CGU sont soumises au droit international et aux conventions applicables.</p>`
    },
    en: {
      title: 'Terms of Use',
      body: `
        <h3>1. Purpose</h3>
        <p>These Terms of Use govern access to and use of the CAMERANADEV website.</p>
        <h3>2. Acceptance</h3>
        <p>By accessing this site, you unconditionally accept these Terms of Use.</p>
        <h3>3. Intellectual Property</h3>
        <p>All content (text, images, logo, design, code) is the exclusive property of CAMERANADEV.
        Any reproduction without authorization is prohibited.</p>
        <h3>4. Advertising</h3>
        <p>This site displays ads via Google AdSense. CAMERANADEV is not responsible for ad content.</p>
        <h3>5. Applicable Law</h3>
        <p>These Terms are subject to international law and applicable conventions.</p>`
    }
  },
  mentions: {
    fr: {
      title: 'Mentions Légales',
      body: `
        <h3>Éditeur du site</h3>
        <p><strong>CAMERANADEV</strong> – Studio de développement mobile et web – Africa<br>
        Email : esandtoungou@gmail.com</p>
        <h3>Hébergement</h3>
        <p>Netlify, Inc. – 512 2nd Street, Suite 200, San Francisco, CA 94107, USA</p>
        <h3>Développement & Design</h3>
        <p>Site conçu et développé par CAMERANADEV. Technologies : HTML5, CSS3, JavaScript vanilla.</p>
        <h3>Propriété intellectuelle</h3>
        <p>Le logo CAMERANADEV et les noms des produits (GENDEUS, CIVIL AR PRO M.S.E.E.,
        Head Chef Christa) sont la propriété exclusive de CAMERANADEV.</p>
        <h3>Publicités</h3>
        <p>Ce site est monétisé via Google AdSense (Google LLC, Mountain View, CA, USA).</p>`
    },
    en: {
      title: 'Legal Notice',
      body: `
        <h3>Site Publisher</h3>
        <p><strong>CAMERANADEV</strong> – Mobile and web development studio – Africa<br>
        Email: esandtoungou@gmail.com</p>
        <h3>Hosting</h3>
        <p>Netlify, Inc. – 512 2nd Street, Suite 200, San Francisco, CA 94107, USA</p>
        <h3>Development & Design</h3>
        <p>Site designed and developed by CAMERANADEV. Technologies: HTML5, CSS3, vanilla JavaScript.</p>
        <h3>Intellectual Property</h3>
        <p>The CAMERANADEV logo and product names (GENDEUS, CIVIL AR PRO M.S.E.E.,
        Head Chef Christa) are the exclusive property of CAMERANADEV.</p>
        <h3>Advertising</h3>
        <p>This site is monetized via Google AdSense (Google LLC, Mountain View, CA, USA).</p>`
    }
  },
  rgpd: {
    fr: {
      title: 'Politique RGPD & Protection des Données',
      body: `
        <h3>1. Engagement RGPD</h3>
        <p>CAMERANADEV s'engage à respecter le RGPD (UE 2016/679) et les lois applicables
        à la protection des données personnelles.</p>
        <h3>2. Base légale</h3>
        <p>Le traitement de vos données repose sur votre consentement explicite (Art. 6.1.a du RGPD).</p>
        <h3>3. Données traitées</h3>
        <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:.9rem">
          <tr style="border-bottom:1px solid var(--border)">
            <th style="text-align:left;padding:8px;color:var(--accent)">Donnée</th>
            <th style="text-align:left;padding:8px;color:var(--accent)">Finalité</th>
            <th style="text-align:left;padding:8px;color:var(--accent)">Conservation</th>
          </tr>
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:8px">Nom, Prénom</td><td style="padding:8px">Identification</td><td style="padding:8px">12 mois</td>
          </tr>
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:8px">Email</td><td style="padding:8px">Réponse à la demande</td><td style="padding:8px">12 mois</td>
          </tr>
          <tr>
            <td style="padding:8px">Cookies AdSense</td><td style="padding:8px">Personnalisation annonces</td><td style="padding:8px">13 mois (Google)</td>
          </tr>
        </table>
        <h3>4. Vos droits</h3>
        <p>Accès, rectification, effacement, opposition : <a href="mailto:esandtoungou@gmail.com" style="color:var(--accent)">esandtoungou@gmail.com</a></p>
        <h3>5. Cookies</h3>
        <p>Ce site utilise des cookies Google AdSense. Désactivez-les via
        <a href="https://adssettings.google.com" target="_blank" style="color:var(--accent)">adssettings.google.com</a>.</p>`
    },
    en: {
      title: 'GDPR & Data Protection Policy',
      body: `
        <h3>1. GDPR Commitment</h3>
        <p>CAMERANADEV is committed to complying with GDPR (EU 2016/679) and applicable data protection laws.</p>
        <h3>2. Legal Basis</h3>
        <p>Processing of your data is based on your explicit consent (Article 6.1.a of the GDPR).</p>
        <h3>3. Data Processed</h3>
        <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:.9rem">
          <tr style="border-bottom:1px solid var(--border)">
            <th style="text-align:left;padding:8px;color:var(--accent)">Data</th>
            <th style="text-align:left;padding:8px;color:var(--accent)">Purpose</th>
            <th style="text-align:left;padding:8px;color:var(--accent)">Retention</th>
          </tr>
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:8px">Name</td><td style="padding:8px">Identification</td><td style="padding:8px">12 months</td>
          </tr>
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:8px">Email</td><td style="padding:8px">Request response</td><td style="padding:8px">12 months</td>
          </tr>
          <tr>
            <td style="padding:8px">AdSense Cookies</td><td style="padding:8px">Ad personalization</td><td style="padding:8px">13 months (Google)</td>
          </tr>
        </table>
        <h3>4. Your Rights</h3>
        <p>Access, correct, erase, object: <a href="mailto:esandtoungou@gmail.com" style="color:var(--accent)">esandtoungou@gmail.com</a></p>
        <h3>5. Cookies</h3>
        <p>This site uses Google AdSense cookies. Disable them at
        <a href="https://adssettings.google.com" target="_blank" style="color:var(--accent)">adssettings.google.com</a>.</p>`
    }
  }
};

function openLegal(type) {
  const lang = window.CAMERANADEV?.currentLang || currentLang || 'fr';
  const d = legalData[type]?.[lang];
  if (!d) return;
  document.getElementById('legalTitle').textContent = d.title;
  document.getElementById('legalBody').innerHTML    = d.body;
  document.getElementById('legalModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLegal() {
  document.getElementById('legalModal').classList.remove('open');
  document.body.style.overflow = '';
}

function initLegalModal() {
  document.getElementById('legalModal')?.addEventListener('click', function(e) {
    if (e.target === this) closeLegal();
  });
}

// ── INITIALISATION UI ─────────────────────────────────────────
function initUI() {
  initTheme();
  initLang();
  initCursor();
  initCookie();
  initLegalModal();
}

// ── EXPORTS GLOBAUX ───────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
Object.assign(window.CAMERANADEV, {
  setTheme,   initTheme,
  setLang,    initLang,   currentLang: () => currentLang,
  initCursor,
  initCookie, cookieChoice,
  openLegal,  closeLegal,
  initUI,
});

// Auto-init si document déjà chargé
if (document.readyState !== 'loading') initUI();
else document.addEventListener('DOMContentLoaded', initUI);
