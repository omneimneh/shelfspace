import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { toSlug } from '../../src/features/catalog/slug.ts';
import { startTestApi, type TestApi } from '../../src/testing/test-api.ts';
import { seedMovies } from './seed-movies.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

test('a second run adds nothing and keeps edits', async () => {
  const where = { kind_slug: { kind: 'MOVIE' as const, slug: 'charade' } };
  await api.database.catalogItem.update({ where, data: { year: 1900 } });
  expect(await seedMovies(api.database)).toBe(0);
  const movie = await api.database.catalogItem.findUnique({ where });
  expect(movie?.year).toBe(1900);
});

test('every movie has a safe address, and every image a source', async () => {
  const file = new URL('./movies.json', import.meta.url);
  const movies = JSON.parse(await readFile(file, 'utf8'));
  for (const { slug, cover } of movies) {
    expect(slug).toBe(toSlug(slug));
    expect(cover.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
  }
});
