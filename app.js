// WatchList — app logic
import {
  STORAGE_KEY, normalizeMovie, normalizeState, statusCount, totalWatched,
  averageRating, genreList, searchMovies, filterByStatus, filterByGenre,
  sortMovies, completionRate, topRated, starText, genId, STATUSES, STATUS_LABELS,
} from './js/utils.js';
import { SEED_MOVIES, GENRES } from './js/data.js';

const $ = id => document.getElementById(id);

let activeStatus = 'all';
let activeGenre = 'all';
let activeSort = 'default';
let activeQuery = '';
let editingId = null;
let starRating = 0;

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    const normalized = normalizeState(parsed);
    if (!normalized.movies.length) return seed();
    return normalized;
  } catch {
    return seed();
  }
}

function seed() {
  const movies = SEED_MOVIES.map(m => normalizeMovie(m)).filter(Boolean);
  const s = normalizeState({ movies });
  save(s);
  return s;
}

function save(s = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setView(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  if (name === 'dashboard') renderDashboard();
  if (name === 'list') renderList();
  if (name === 'add') renderAdd();
}

// ---------- dashboard ----------
function renderDashboard() {
  const movies = state.movies;
  const watched = totalWatched(movies);
  const rate = completionRate(movies);
  const avg = averageRating(movies);

  $('statsGrid').innerHTML = `
    <div class="stat-card"><div class="label">Đã thêm</div><div class="value">${movies.length}</div><div class="sub">phim trong danh sách</div></div>
    <div class="stat-card"><div class="label">Đã xem</div><div class="value">${watched}</div><div class="sub">${rate}% hoàn thành</div></div>
    <div class="stat-card"><div class="label">Cần xem</div><div class="value">${statusCount(movies, 'want')}</div><div class="sub">chờ nước mắt</div></div>
    <div class="stat-card"><div class="label">Đang xem</div><div class="value">${statusCount(movies, 'watching')}</div><div class="sub">đang theo dõi</div></div>
    <div class="stat-card"><div class="label">Đánh giá TB</div><div class="value">${avg || '—'}${avg ? '★' : ''}</div><div class="sub">trên phim đã xem</div></div>
  `;

  const top = topRated(movies, 5);
  $('topRatedList').innerHTML = top.length
    ? top.map((m, i) => `
      <div class="top-item">
        <div class="top-rank">#${i + 1}</div>
        <div class="top-info">
          <div class="top-title">${escapeHtml(m.title)}</div>
          <div class="top-meta">${m.year} · ${escapeHtml(m.genre)}</div>
        </div>
        <div class="top-stars">${starText(m.rating)}</div>
      </div>`).join('')
    : '<div class="empty">Chưa có phim nào được đánh giá 📺</div>';

  $('progressBar').style.width = `${rate}%`;
  $('progressLabel').textContent = `${rate}% — ${watched}/${movies.length} đã xem`;

  // topbar stats
  $('topbarStats').innerHTML = `<span class="stat-pill">📺 <strong>${movies.length}</strong> phim</span><span class="stat-pill">⭐ <strong>${avg || 0}</strong></span>`;
}

// ---------- list ----------
function renderList() {
  const movies = searchMovies(state.movies, activeQuery);
  const filtered = filterByGenre(filterByStatus(movies, activeStatus), activeGenre);
  const sorted = sortMovies(filtered, activeSort);

  const genreSelect = $('genreFilter');
  const genres = genreList(state.movies);
  genreSelect.innerHTML = `<option value="all">🎨 Tất cả thể loại</option>${genres.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}`;
  genreSelect.value = activeGenre;

  if (!sorted.length) {
    $('movieList').innerHTML = '<div class="empty">Không tìm thấy phim phù hợp 😔</div>';
    return;
  }

  $('movieList').innerHTML = sorted.map(m => {
    const stars = starText(m.rating);
    return `
      <div class="movie-item">
        <div class="movie-info">
          <div class="movie-title">${escapeHtml(m.title)}</div>
          <div class="movie-meta">
            <span>📅 ${m.year}</span>
            <span>🎨 ${escapeHtml(m.genre)}</span>
            <span class="status-chip ${m.status}">${STATUS_LABELS[m.status]}</span>
          </div>
          ${m.notes ? `<div class="movie-meta" style="font-style:italic;margin-top:5px;color:var(--accent)">"${escapeHtml(m.notes)}"</div>` : ''}
          <div class="movie-stars">${stars}</div>
        </div>
        <div class="movie-actions">
          <button class="action-btn" data-action="edit" data-id="${m.id}">✏️ Sửa</button>
          <button class="action-btn danger" data-action="delete" data-id="${m.id}">🗑️ Xóa</button>
        </div>
      </div>`;
  }).join('');

  $('movieList').querySelectorAll('[data-action="edit"]').forEach(btn => {
    btn.addEventListener('click', () => startEdit(btn.dataset.id));
  });
  $('movieList').querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', () => deleteMovie(btn.dataset.id));
  });
}

function deleteMovie(id) {
  const m = state.movies.find(x => x.id === id);
  state.movies = state.movies.filter(x => x.id !== id);
  save();
  renderDashboard();
  renderList();
  toast(`Đã xóa "${m?.title || 'phim'}"`);
}

function startEdit(id) {
  const m = state.movies.find(x => x.id === id);
  if (!m) return;
  editingId = id;
  starRating = m.rating || 0;
  $('fTitle').value = m.title;
  $('fYear').value = m.year || '';
  $('fGenre').value = m.genre;
  $('fStatus').value = m.status;
  $('fNotes').value = m.notes || '';
  renderStarInput();
  $('addTitle').textContent = '✏️ Sửa phim';
  $('btnCancelEdit').style.display = 'inline-block';
  setView('add');
}

// ---------- add/edit ----------
function renderAdd() {
  // fill genre select
  const select = $('fGenre');
  const current = select.value;
  select.innerHTML = GENRES.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
  if (current && GENRES.includes(current)) select.value = current;
  $('fYear').value = $('fYear').value || new Date().getFullYear();
  renderStarInput();
}

function renderStarInput() {
  $('starInput').querySelectorAll('button').forEach(btn => {
    const n = Number(btn.dataset.star);
    btn.classList.toggle('on', n <= starRating);
  });
}

function submitMovie(e) {
  e.preventDefault();
  const title = $('fTitle').value.trim();
  if (!title) { toast('Nhập tên phim'); return; }
  const year = Number($('fYear').value) || new Date().getFullYear();
  const payload = {
    id: editingId || genId('mv'),
    title,
    year,
    genre: $('fGenre').value,
    status: $('fStatus').value,
    rating: starRating,
    notes: $('fNotes').value,
    addedAt: editingId ? state.movies.find(m => m.id === editingId)?.addedAt : new Date().toISOString(),
  };
  const movie = normalizeMovie(payload);
  if (!movie) { toast('Dữ liệu không hợp lệ'); return; }

  if (editingId) {
    state.movies = state.movies.map(m => m.id === editingId ? movie : m);
    toast(`Đã cập nhật "${movie.title}"`);
  } else {
    state.movies.push(movie);
    toast(`Đã thêm "${movie.title}"`);
  }
  save();
  cancelEdit();
  setView('list');
}

function cancelEdit() {
  editingId = null;
  $('addTitle').textContent = '➕ Thêm phim';
  $('btnCancelEdit').style.display = 'none';
  $('movieForm').reset();
  starRating = 0;
  renderStarInput();
}

// ---------- init ----------
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
  $('searchInput').addEventListener('input', e => { activeQuery = e.target.value; renderList(); });
  $('statusFilter').addEventListener('change', e => { activeStatus = e.target.value; renderList(); });
  $('genreFilter').addEventListener('change', e => { activeGenre = e.target.value; renderList(); });
  $('sortBy').addEventListener('change', e => { activeSort = e.target.value; renderList(); });
  $('movieForm').addEventListener('submit', submitMovie);
  $('btnCancelEdit').addEventListener('click', () => { cancelEdit(); setView('list'); });
  $('starInput').querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.star);
      starRating = starRating === n ? 0 : n;
      renderStarInput();
    });
  });
  renderDashboard();
});
