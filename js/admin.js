/* ============================================================
   CAMERANADEV – admin.js
   Dashboard Admin : statistiques, gestion utilisateurs,
   activité récente, modération
   ============================================================ */

'use strict';

// ── SÉCURITÉ : vérifier que c'est un admin ───────────────────
async function checkAdminAccess() {
  const user = window.CAMERANADEV?.getCurrentUser?.();
  if (!user) {
    window.location.href = '/';
    return false;
  }

  if (!firebase?.firestore) return false;

  const snap = await firebase.firestore().collection('users').doc(user.uid).get();
  if (!snap.exists || !snap.data().isAdmin) {
    console.warn('[ADMIN] Accès refusé pour', user.email);
    window.location.href = '/';
    return false;
  }

  document.body.classList.add('is-admin');
  console.info('[ADMIN] Accès autorisé pour', user.email);
  return true;
}

// ── STATISTIQUES GLOBALES ─────────────────────────────────────
async function loadDashboardStats() {
  if (!firebase?.firestore) {
    _renderDemoStats();
    return;
  }

  const db = firebase.firestore();

  try {
    // Compteurs Firestore
    const [usersSnap, premiumSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('users').where('plan', '==', 'premium').get(),
    ]);

    const totalUsers   = usersSnap.size;
    const premiumUsers = premiumSnap.size;
    const freeUsers    = totalUsers - premiumUsers;

    // Revenus estimés (premium × prix mensuel en FCFA)
    const MONTHLY_PRICE = 5000;
    const revenue = premiumUsers * MONTHLY_PRICE;

    _updateStatCard('stat-total-users',   totalUsers);
    _updateStatCard('stat-premium-users', premiumUsers);
    _updateStatCard('stat-free-users',    freeUsers);
    _updateStatCard('stat-revenue',       revenue.toLocaleString('fr-FR') + ' FCFA');

    // Activité récente
    await loadRecentActivity();

  } catch (err) {
    console.error('[ADMIN] Erreur chargement stats :', err);
    _renderDemoStats();
  }
}

// ── ACTIVITÉ RÉCENTE ─────────────────────────────────────────
async function loadRecentActivity() {
  if (!firebase?.firestore) return;
  const db = firebase.firestore();

  const snap = await db.collection('users')
    .orderBy('createdAt', 'desc')
    .limit(10)
    .get();

  const tbody = document.getElementById('activity-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  snap.forEach(doc => {
    const data = doc.data();
    const row  = document.createElement('tr');
    row.innerHTML = `
      <td>${data.email || '—'}</td>
      <td><span class="badge badge-${data.plan || 'free'}">${data.plan || 'free'}</span></td>
      <td>${_formatDate(data.createdAt)}</td>
      <td>${_formatDate(data.lastLogin)}</td>
      <td>
        <button class="adm-topbar-btn" onclick="CAMERANADEV.admin.togglePremium('${doc.id}','${data.plan}')">
          ${data.plan === 'premium' ? '⬇ Rétrograder' : '⬆ Upgrader'}
        </button>
      </td>`;
    tbody.appendChild(row);
  });
}

// ── GESTION UTILISATEURS ─────────────────────────────────────
async function togglePremium(uid, currentPlan) {
  const newPlan = currentPlan === 'premium' ? 'free' : 'premium';
  if (!confirm(`Passer cet utilisateur en "${newPlan}" ?`)) return;
  await window.CAMERANADEV?.setUserPlan?.(uid, newPlan);
  await loadDashboardStats();
}

async function banUser(uid) {
  if (!confirm('Bannir cet utilisateur ?')) return;
  if (!firebase?.firestore) return;
  await firebase.firestore().collection('users').doc(uid).update({ isBanned: true });
  await loadDashboardStats();
}

// ── GRAPHIQUE SIMPLE ─────────────────────────────────────────
function renderBarChart(containerId, data = []) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const max = Math.max(...data.map(d => d.value), 1);
  container.innerHTML = data.map(d => `
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
      <div class="chart-bar" style="height:${Math.round((d.value/max)*160)}px" title="${d.label}: ${d.value}"></div>
      <span style="font-size:.6rem;color:var(--adm-text3)">${d.label}</span>
    </div>
  `).join('');
}

// ── DEMO DATA (si Firebase non dispo) ────────────────────────
function _renderDemoStats() {
  _updateStatCard('stat-total-users',   1234);
  _updateStatCard('stat-premium-users', 87);
  _updateStatCard('stat-free-users',    1147);
  _updateStatCard('stat-revenue',       '435 000 FCFA');
  console.info('[ADMIN] Mode démo – données fictives.');

  // Graphique démo
  renderBarChart('revenue-chart', [
    { label: 'Jan', value: 45000 },
    { label: 'Fév', value: 52000 },
    { label: 'Mar', value: 38000 },
    { label: 'Avr', value: 61000 },
    { label: 'Mai', value: 55000 },
    { label: 'Jui', value: 72000 },
  ]);
}

// ── HELPERS ──────────────────────────────────────────────────
function _updateStatCard(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function _formatDate(ts) {
  if (!ts) return '—';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

// ── INITIALISATION ADMIN ─────────────────────────────────────
async function initAdmin() {
  const ok = await checkAdminAccess();
  if (!ok) return;
  await loadDashboardStats();

  // Rafraîchissement auto toutes les 60s
  setInterval(loadDashboardStats, 60_000);
}

// ── SIDEBAR MOBILE ────────────────────────────────────────────
function toggleAdminSidebar() {
  document.querySelector('.adm-sidebar')?.classList.toggle('open');
}

// ── EXPORTS ──────────────────────────────────────────────────
window.CAMERANADEV = window.CAMERANADEV || {};
window.CAMERANADEV.admin = {
  init:            initAdmin,
  loadStats:       loadDashboardStats,
  loadActivity:    loadRecentActivity,
  togglePremium,
  banUser,
  renderBarChart,
  toggleSidebar:   toggleAdminSidebar,
};

// Auto-init sur la page admin
if (document.body.dataset.page === 'admin') {
  document.addEventListener('DOMContentLoaded', initAdmin);
}
