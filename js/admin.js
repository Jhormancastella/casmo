// js/admin.js - Panel Admin: CRUD completo de juegos

import {
  db,
  auth,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  onAuthStateChanged,
  isAdmin,
  ADMIN_UID,
  signOut
} from './firebase-config.js';

// DOM
const gameForm = document.getElementById('game-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit');
const formError = document.getElementById('form-error');
const formSuccess = document.getElementById('form-success');
const gamesList = document.getElementById('games-list');
const logoutBtn = document.getElementById('logout-btn');

let editingGameId = null;
let unsubscribeGames = null;

document.addEventListener('DOMContentLoaded', () => {
  onAuthStateChanged(auth, (user) => {
    if (!user || !isAdmin(user)) {
      window.location.href = 'index.html';
    }
  });

  gameForm.addEventListener('submit', handleGameSubmit);
  cancelEditBtn.addEventListener('click', cancelEdit);
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await signOut(auth);
      window.location.href = 'index.html';
    });
  }

  loadGames();
});

function loadGames() {
  const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
  unsubscribeGames = onSnapshot(q, (snap) => {
    const games = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderGamesList(games);
  }, (err) => {
    console.error('Error admin:', err);
    gamesList.innerHTML = '<div class="error-msg">Error al cargar juegos</div>';
  });
}

function renderGamesList(games) {
  if (!games.length) {
    gamesList.innerHTML = '<div class="empty-state"><p>No hay juegos aún. Agrega el primero con el formulario.</p></div>';
    return;
  }

  gamesList.innerHTML = games.map(game => `
    <div class="game-item" data-id="${game.id}">
      <div class="game-item-thumb-wrapper">
        <img src="${escapeHtml(game.imageUrl)}" 
             alt="${escapeHtml(game.title)}" 
             class="game-item-thumb"
             onerror="this.parentElement.style.background='var(--bg-card)'">
      </div>
      <div class="game-item-body">
        <div class="game-item-title">${escapeHtml(game.title)}</div>
        <div class="game-item-meta">
          ${game.isMobile ? '<span class="badge mobile">📱 Móvil</span>' : ''}
          ${game.isDesktop ? '<span class="badge desktop">💻 Escritorio</span>' : ''}
        </div>
      </div>
      <div class="game-item-actions">
        <button class="btn-icon edit" data-action="edit" title="Editar">✏️</button>
        <button class="btn-icon delete" data-action="delete" title="Eliminar">🗑️</button>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.game-item-actions .btn-icon').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const item = e.currentTarget.closest('.game-item');
      const gid = item.dataset.id;
      const action = e.currentTarget.dataset.action;
      if (action === 'edit') editGame(gid);
      else if (action === 'delete') deleteGame(gid, item);
    });
  });
}

async function handleGameSubmit(e) {
  e.preventDefault();
  formError.textContent = '';
  formSuccess.textContent = '';
  submitBtn.disabled = true;

  const data = {
    title: document.getElementById('title').value.trim(),
    description: document.getElementById('description').value.trim(),
    imageUrl: document.getElementById('imageUrl').value.trim(),
    gameUrl: document.getElementById('gameUrl').value.trim(),
    isMobile: document.getElementById('isMobile').checked,
    isDesktop: document.getElementById('isDesktop').checked,
    updatedAt: serverTimestamp()
  };

  if (!data.isMobile && !data.isDesktop) {
    formError.textContent = '⚠️ Selecciona al menos una plataforma';
    submitBtn.disabled = false;
    return;
  }

  try {
    if (editingGameId) {
      await updateDoc(doc(db, 'games', editingGameId), data);
      formSuccess.textContent = '✅ Juego actualizado';
    } else {
      data.createdAt = serverTimestamp();
      await addDoc(collection(db, 'games'), data);
      formSuccess.textContent = '✅ Juego agregado';
    }
    setTimeout(() => {
      gameForm.reset();
      formSuccess.textContent = '';
      if (editingGameId) cancelEdit();
    }, 1200);
  } catch (error) {
    console.error(error);
    formError.textContent = `⚠️ ${error.message}`;
  } finally {
    submitBtn.disabled = false;
  }
}

async function editGame(gid) {
  try {
    const snap = await getDoc(doc(db, 'games', gid));
    if (!snap.exists()) return;
    const g = snap.data();
    document.getElementById('title').value = g.title || '';
    document.getElementById('description').value = g.description || '';
    document.getElementById('imageUrl').value = g.imageUrl || '';
    document.getElementById('gameUrl').value = g.gameUrl || '';
    document.getElementById('isMobile').checked = g.isMobile || false;
    document.getElementById('isDesktop').checked = g.isDesktop || false;
    editingGameId = gid;
    formTitle.textContent = '✏️ Editar Juego';
    submitBtn.textContent = '💾 Actualizar';
    cancelEditBtn.classList.remove('hidden');
    document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    formError.textContent = '⚠️ Error al cargar juego';
  }
}

function cancelEdit() {
  gameForm.reset();
  editingGameId = null;
  formTitle.textContent = '✨ Agregar Juego';
  submitBtn.textContent = '💾 Guardar';
  cancelEditBtn.classList.add('hidden');
  formError.textContent = '';
  formSuccess.textContent = '';
}

async function deleteGame(gid, item) {
  if (!confirm('¿Eliminar este juego? Esta acción no se puede deshacer.')) return;
  try {
    await deleteDoc(doc(db, 'games', gid));
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    setTimeout(() => item.remove(), 300);
    if (editingGameId === gid) cancelEdit();
  } catch (error) {
    alert('❌ No se pudo eliminar');
  }
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
