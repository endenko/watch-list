// WatchList — pure helpers
export const STORAGE_KEY = 'watch-list:state:v1';

export const STATUSES = ['watching', 'watched', 'want', 'dropped'];
export const STATUS_LABELS = {
  watching: '🍿 Đang xem',
  watched: '✅ Đã xem',
  want: '🎯 Cần xem',
  dropped: '❌ Bỏ',
};

export function normalizeMovie(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim().slice(0, 120);
  if (!title) return null;
  const year = Math.max(1888, Math.min(2100, Math.round(Number(raw.year) || new Date().getFullYear())));
  const status = STATUSES.includes(raw.status) ? raw.status : 'want';
  const rating = Math.max(0, Math.min(5, Math.round(Number(raw.rating) || 0)));
  return {
    id: raw.id || genId('mv'),
    title,
    year,
    genre: String(raw.genre || 'Khác').trim().slice(0, 60) || 'Khác',
    status,
    rating,
    notes: String(raw.notes || '').trim().slice(0, 300),
    addedAt: raw.addedAt || new Date().toISOString(),
  };
}

export function normalizeState(raw) {
  const base = { version: 1, movies: [] };
  if (!raw || typeof raw !== 'object') return base;
  const movies = Array.isArray(raw.movies) ? raw.movies.map(normalizeMovie).filter(Boolean) : [];
  return { version: 1, movies };
}

export function statusCount(movies, status) {
  return (movies || []).filter(m => m.status === status).length;
}

export function totalWatched(movies) {
  return (movies || []).filter(m => m.status === 'watched').length;
}

export function averageRating(movies, { onlyWatched = true } = {}) {
  const list = onlyWatched ? (movies || []).filter(m => m.status === 'watched') : (movies || []);
  const rated = list.filter(m => m.rating > 0);
  if (!rated.length) return 0;
  return Math.round((rated.reduce((s, m) => s + m.rating, 0) / rated.length) * 10) / 10;
}

export function genreList(movies) {
  return [...new Set((movies || []).map(m => m.genre))].sort();
}

export function searchMovies(movies, query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return movies;
  return (movies || []).filter(m =>
    m.title.toLowerCase().includes(q)
    || m.genre.toLowerCase().includes(q)
    || String(m.year).includes(q)
    || m.notes.toLowerCase().includes(q)
  );
}

export function filterByStatus(movies, status) {
  if (!status || status === 'all') return movies;
  return (movies || []).filter(m => m.status === status);
}

export function filterByGenre(movies, genre) {
  if (!genre || genre === 'all') return movies;
  return (movies || []).filter(m => m.genre === genre);
}

export function sortMovies(movies, sortBy) {
  const arr = [...(movies || [])];
  if (sortBy === 'year') return arr.sort((a, b) => b.year - a.year);
  if (sortBy === 'rating') return arr.sort((a, b) => b.rating - a.rating);
  if (sortBy === 'title') return arr.sort((a, b) => a.title.localeCompare(b.title));
  return arr.sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')); // default: newest
}

export function completionRate(movies) {
  if (!(movies || []).length) return 0;
  const watched = (movies || []).filter(m => m.status === 'watched').length;
  return Math.round((watched / movies.length) * 100);
}

export function topRated(movies, n = 5) {
  return [...(movies || [])]
    .filter(m => m.status === 'watched' && m.rating > 0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, n);
}

export function genId(prefix = 'mv') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function starText(rating, max = 5) {
  const r = Math.round(Number(rating) || 0);
  return '★'.repeat(r) + '☆'.repeat(Math.max(0, max - r));
}
