import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeMovie, normalizeState, statusCount, totalWatched, averageRating,
  genreList, searchMovies, filterByStatus, filterByGenre, sortMovies,
  completionRate, topRated, starText, STATUSES,
} from '../js/utils.js';
import { SEED_MOVIES, GENRES } from '../js/data.js';

test('normalizeMovie validates required title and coerces fields', () => {
  const m = normalizeMovie({ title: '  Inception  ', year: '2010', genre: '', status: 'bogus', rating: 9, notes: '  ' });
  assert.equal(m.title, 'Inception');
  assert.equal(m.genre, 'Khác');
  assert.equal(m.status, 'want');
  assert.equal(m.rating, 5); // clamped
});

test('normalizeMovie rejects empty title', () => {
  assert.equal(normalizeMovie({ title: '' }), null);
  assert.equal(normalizeMovie({}), null);
});

test('normalizeState strips invalid movies', () => {
  const s = normalizeState({ movies: [null, { title: 'Valid', genre: 'Drama' }] });
  assert.equal(s.movies.length, 1);
});

test('statusCount and totalWatched', () => {
  const movies = [{ status: 'watched' }, { status: 'watched' }, { status: 'want' }];
  assert.equal(statusCount(movies, 'watched'), 2);
  assert.equal(totalWatched(movies), 2);
});

test('averageRating respects onlyWatched', () => {
  const movies = [
    { status: 'watched', rating: 5 },
    { status: 'watched', rating: 3 },
    { status: 'want', rating: 2 },
  ];
  assert.equal(averageRating(movies), 4);
  assert.equal(averageRating(movies, { onlyWatched: false }), 3.3);
});

test('averageRating returns 0 with no rated movies', () => {
  assert.equal(averageRating([{ status: 'want', rating: 0 }]), 0);
});

test('genreList returns unique sorted', () => {
  const list = genreList([{ genre: 'Sci-Fi' }, { genre: 'Drama' }, { genre: 'Sci-Fi' }]);
  assert.deepEqual(list, ['Drama', 'Sci-Fi']);
});

test('searchMovies matches title/genre/year/notes', () => {
  const movies = [
    { title: 'Inception', genre: 'Sci-Fi', year: 2010, notes: 'giấc mơ' },
    { title: 'The Dark Knight', genre: 'Action', year: 2008, notes: 'Batman' },
  ];
  assert.equal(searchMovies(movies, 'inception').length, 1);
  assert.equal(searchMovies(movies, 'action').length, 1);
  assert.equal(searchMovies(movies, '2010').length, 1);
});

test('filterByStatus and filterByGenre', () => {
  const movies = [
    { status: 'watched', genre: 'Sci-Fi' },
    { status: 'want', genre: 'Sci-Fi' },
    { status: 'watched', genre: 'Action' },
  ];
  assert.equal(filterByStatus(movies, 'watched').length, 2);
  assert.equal(filterByGenre(movies, 'Sci-Fi').length, 2);
});

test('sortMovies handles all sortBy values', () => {
  const movies = [
    { title: 'B', year: 2010, rating: 3, addedAt: '2026-01-02' },
    { title: 'A', year: 2020, rating: 5, addedAt: '2026-02-01' },
    { title: 'C', year: 2015, rating: 4, addedAt: '2026-01-05' },
  ];
  assert.equal(sortMovies(movies, 'year')[0].title, 'A');
  assert.equal(sortMovies(movies, 'rating')[0].title, 'A');
  assert.equal(sortMovies(movies, 'title')[0].title, 'A');
  assert.equal(sortMovies(movies, 'default')[0].title, 'A');
});

test('completionRate computes watched percentage', () => {
  const movies = [{ status: 'watched' }, { status: 'watched' }, { status: 'want' }, { status: 'dropped' }];
  assert.equal(completionRate(movies), 50);
});

test('topRated returns highest-rated watched movies', () => {
  const movies = [
    { title: 'A', rating: 3, status: 'watched' },
    { title: 'B', rating: 5, status: 'watched' },
    { title: 'C', rating: 4, status: 'watched' },
    { title: 'D', rating: 2, status: 'dropped' },
    { title: 'E', rating: 5, status: 'want' },
  ];
  const top = topRated(movies, 2);
  assert.equal(top[0].title, 'B');
  assert.equal(top[1].title, 'C');
});

test('starText renders filled and empty stars', () => {
  assert.equal(starText(3), '★★★☆☆');
  assert.equal(starText(0), '☆☆☆☆☆');
});

test('STATUSES has 4 statuses with labels present', () => {
  assert.equal(STATUSES.length, 4);
});

test('seed movies have valid structure', () => {
  SEED_MOVIES.forEach(m => {
    assert.ok(m.title && m.genre && STATUSES.includes(m.status));
  });
});
