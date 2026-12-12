import { expect, test } from 'vitest';
import { sampleMovies } from '../catalog/sample-movies.ts';
import { getMovieData } from './movie-data.server.ts';
import { movieStructuredData } from './structured-data.ts';

test('finds no data for an unknown movie', () => {
  expect(getMovieData('nope')).toBeNull();
});

test('every movie has details', () => {
  for (const { slug } of sampleMovies) {
    expect(getMovieData(slug)?.details.overview).toBeTruthy();
  }
});

test('keeps critic scores on the server when the switch is off', () => {
  const data = JSON.stringify(getMovieData('vertigo', false));
  expect(data).not.toMatch(/rottenTomatoes|metacritic/);
});

test('suggests movies for a reason, and never the same movie', () => {
  const related = getMovieData('north-by-northwest')?.related ?? [];
  const names = related.map(({ name }) => name);
  expect(names[0]).toBe('Directed by Alfred Hitchcock');
  expect(names).toContain('With Cary Grant');
  for (const { movies } of related) {
    expect(movies.length).toBeGreaterThan(0);
    expect(movies.map(({ slug }) => slug)).not.toContain('north-by-northwest');
  }
});

test('describes a movie to search engines', () => {
  const data = getMovieData('vertigo');
  if (!data) throw new Error('Vertigo is missing');
  expect(movieStructuredData(data, 'https://example.com')).toMatchObject({
    '@type': 'Movie',
    name: 'Vertigo',
    duration: 'PT128M',
    image: 'https://example.com/sample/posters/vertigo.webp',
  });
  expect(movieStructuredData(data)).not.toHaveProperty('image');
});
