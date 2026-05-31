// js/app.js - Casmo Web: retro theme, dark/light mode, pagination

import {
  db,
  auth,
  collection,
  query,
  orderBy,
  onSnapshot,
  signInWithEmailAndPassword
} from './firebase-config.js';

// ===== DOM =====
const gamesGrid      = document.getElementById('juegos');
const modal          = document.getElementById('game-modal');
const modalClose     = document.querySelector('#game-modal .modal-close');
const modalBackdrop  = document.querySelector('#game-modal .modal-backdrop');
const filterBtns     = document.querySelectorAll('.filter-btn');
const paginationEl   = document.getElementById('pagination');

const modalImage       = document.getElementById('modal-image');
const modalTitle       = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalMobile      = document.getElementById('modal-mobile');
const modalDesktop     = document.getElementById('modal-desktop');
const modalPlay        = document.getElementById('modal-play');

const btnTheme       = document.getElementById('btn-theme');
const btnAdminModal  = document.getElementById('btn-admin-modal');
const adminModal     = document.getElementById('admin-modal');
const btnAdminLogin  = document.getElementById('btn-admin-login');
const adminLoginError   = document.getElementById('admin-login-error');
const adminLoginSuccess = document.getElementById('admin-login-success');
const adminEmailInput   = document.getElementById('admin-email');
const adminPasswordInput = document.getElementById('admin-password');

// ===== ESTADO =====
let allGames     = [];
let currentFilter = 'all';
let currentPage  = 1;
const PAGE_SIZE  = 9;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Tema guardado
  const savedTheme = localStorage.getItem('casmo-theme') || 'dark';
  applyTheme(savedTheme);

  loadGames();
  startLogoSequence();

  // Filtros
  filterBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      currentFilter = e.currentTarget.dataset.filter;
      currentPage = 1;
      renderPage();
    });
  });

  // Toggle tema
  btnTheme.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('casmo-theme', next);
  });

  // Admin modal
  btnAdminModal.addEventListener('click', openAdminModal);
  btnAdminLogin.addEventListener('click', handleAdminLogin);
  document.querySelector('#admin-modal .modal-close').addEventListener('click', closeAdminModal);
  document.querySelector('#admin-modal .modal-backdrop').addEventListener('click', closeAdminModal);

  // Game modal
  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (adminModal.open) closeAdminModal();
      else if (modal.open) closeModal();
    }
  });

  modal.addEventListener('toggle', () => {
    document.body.style.overflow = modal.open ? 'hidden' : '';
  });
});

// ===== TEMA =====
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme === 'light' ? 'light' : '';
  if (btnTheme) btnTheme.textContent = theme === 'light' ? '🌑' : '🌙';
}

// ===== FIRESTORE =====
function loadGames() {
  const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
  onSnapshot(q, snap => {
    allGames = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    currentPage = 1;
    renderPage();
  }, err => {
    console.error(err);
    gamesGrid.innerHTML = `<div class="loading" style="color:var(--danger)">⚠️ Error al cargar juegos.</div>`;
  });
}

function filterGames() {
  if (currentFilter === 'mobile')  return allGames.filter(g => g.isMobile);
  if (currentFilter === 'desktop') return allGames.filter(g => g.isDesktop);
  return allGames;
}

// ===== PAGINACIÓN =====
function renderPage() {
  const filtered = filterGames();
  const total    = filtered.length;
  const pages    = Math.ceil(total / PAGE_SIZE);

  if (currentPage > pages && pages > 0) currentPage = pages;

  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = filtered.slice(start, start + PAGE_SIZE);

  renderGames(slice, total);
  renderPagination(pages);
}

function renderPagination(pages) {
  if (!paginationEl) return;
  if (pages <= 1) { paginationEl.innerHTML = ''; return; }

  let html = '';

  // Prev
  html += `<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Anterior">‹</button>`;

  // Páginas
  for (let i = 1; i <= pages; i++) {
    if (pages > 7 && i > 2 && i < pages - 1 && Math.abs(i - currentPage) > 1) {
      if (i === 3 || i === pages - 2) html += `<span class="page-dots">…</span>`;
      continue;
    }
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }

  // Next
  html += `<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === pages ? 'disabled' : ''} aria-label="Siguiente">›</button>`;

  paginationEl.innerHTML = html;

  paginationEl.querySelectorAll('.page-btn:not(:disabled)').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = parseInt(btn.dataset.page);
      renderPage();
      document.getElementById('juegos').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// ===== RENDER CARTAS =====
function renderGames(games, total) {
  if (!games.length) {
    gamesGrid.innerHTML = `<div class="loading">${currentFilter === 'all' ? '🎮 No hay juegos aún' : '🔍 Sin juegos en esta categoría'}</div>`;
    return;
  }

  gamesGrid.innerHTML = games.map(game => `
    <article class="game-card"
             tabindex="0"
             role="button"
             aria-label="Ver detalles de ${escapeHtml(game.title)}"
             data-id="${game.id}">
      <div class="card-image-wrapper">
        <img src="${escapeHtml(game.imageUrl)}"
             alt="${escapeHtml(game.title)}"
             class="card-image"
             loading="lazy"
             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22><rect fill=%22%231e1828%22 width=%22400%22 height=%22300%22/><text x=%2250%%22 y=%2250%%22 fill=%22%23c9a84c%22 font-size=%2218%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22>🎮 Sin imagen</text></svg>'">
      </div>
      <div class="card-content">
        <h3 class="card-title">${escapeHtml(game.title)}</h3>
        <p class="card-description">${escapeHtml(game.description)}</p>
        <div class="card-badges">
          ${game.isMobile  ? '<span class="badge mobile">📱 Móvil</span>'      : ''}
          ${game.isDesktop ? '<span class="badge desktop">💻 Escritorio</span>' : ''}
        </div>
      </div>
    </article>
  `).join('');

  gamesGrid.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset.id));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card.dataset.id); }
    });
  });
}

// ===== MODAL JUEGO =====
function openModal(gameId) {
  const game = allGames.find(g => g.id === gameId);
  if (!game) return;
  modalImage.src = game.imageUrl;
  modalImage.alt = game.title;
  modalTitle.textContent       = game.title;
  modalDescription.textContent = game.description;
  modalPlay.href               = game.gameUrl;
  modalMobile.style.display  = game.isMobile  ? 'inline-flex' : 'none';
  modalDesktop.style.display = game.isDesktop ? 'inline-flex' : 'none';
  modal.showModal();
}

function closeModal() { modal.close(); }

// ===== LOGO SECUENCIA =====
function startLogoSequence() {
  const total   = 13;
  let current   = 1;
  const img     = document.querySelector('.logo-img');
  const favicon = document.querySelector("link[rel='icon']");

  function update() {
    const src = `img/${String(current).padStart(4, '0')}.png`;
    if (img)     img.src     = src;
    if (favicon) favicon.href = src;
    current = current >= total ? 1 : current + 1;
  }
  update();
  setInterval(update, 1000);
}

// ===== ADMIN MODAL =====
function openAdminModal() {
  adminLoginError.textContent = '';
  adminLoginSuccess.textContent = '';
  adminEmailInput.value = '';
  adminPasswordInput.value = '';
  adminModal.showModal();
  document.body.style.overflow = 'hidden';
  setTimeout(() => adminEmailInput.focus(), 100);
}

function closeAdminModal() {
  adminModal.close();
  document.body.style.overflow = '';
}

async function handleAdminLogin() {
  adminLoginError.textContent = '';
  adminLoginSuccess.textContent = '';
  const email    = adminEmailInput.value.trim();
  const password = adminPasswordInput.value;
  if (!email || !password) { adminLoginError.textContent = '⚠️ Completa todos los campos'; return; }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    adminLoginSuccess.textContent = '✅ Acceso concedido. Redirigiendo...';
    setTimeout(() => { closeAdminModal(); window.location.href = 'admin.html'; }, 700);
  } catch (err) {
    const msgs = {
      'auth/invalid-email':    'Email inválido',
      'auth/user-not-found':   'Usuario no encontrado',
      'auth/wrong-password':   'Contraseña incorrecta',
      'auth/too-many-requests':'Demasiados intentos. Intenta más tarde',
      'auth/user-disabled':    'Cuenta deshabilitada',
    };
    adminLoginError.textContent = `⚠️ ${msgs[err.code] || 'Error de autenticación'}`;
  }
}

// ===== UTILS =====
function escapeHtml(text) {
  if (!text) return '';
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

export function refreshGames() { console.log('🔄 Juegos en tiempo real'); }
