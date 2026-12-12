import { expect, test } from 'vitest';
import { sampleMovies } from './features/catalog/sample-movies.ts';
import { paths, toSlug } from './paths.ts';

test('turns names into lowercase words with hyphens', () => {
  expect(toSlug("It's a Wonderful Life")).toBe('its-a-wonderful-life');
  expect(toSlug('Rúnar Rúnarsson')).toBe('runar-runarsson');
});

test('puts filters in the query, not in the path', () => {
  expect(paths.moviesBy({ genre: 'Film noir', decade: '1950s' })).toBe(
    '/movies?genre=film-noir&decade=1950s',
  );
});

test('escapes the return address', () => {
  expect(paths.signIn('/lists?sort=new')).toBe(
    '/sign-in?next=%2Flists%3Fsort%3Dnew',
  );
});

test('every movie has a unique address with safe characters', () => {
  const slugs = sampleMovies.map((movie) => movie.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const slug of slugs) expect(slug).toBe(toSlug(slug));
});
