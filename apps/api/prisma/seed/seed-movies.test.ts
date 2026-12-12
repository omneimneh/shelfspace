import { access } from 'node:fs/promises';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { toSlug } from '../../src/features/catalog/slug.ts';
import { startTestApi, type TestApi } from '../../src/testing/test-api.ts';
import {
  FEATURED_MOVIES,
  MORE_MOVIES,
  readSeed,
  seedMovies,
} from './seed-movies.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

test('a second run adds nothing and keeps edits', async () => {
  const where = { kind_slug: { kind: 'MOVIE' as const, slug: 'charade' } };
  await api.database.catalogItem.update({ where, data: { year: 1900 } });
  expect(await seedMovies(api.database, await readSeed(FEATURED_MOVIES))).toBe(
    0,
  );
  const movie = await api.database.catalogItem.findUnique({ where });
  expect(movie?.year).toBe(1900);
});

test('the seed has 200 or more movies, and none of them twice', async () => {
  const movies = [
    ...(await readSeed(FEATURED_MOVIES)),
    ...(await readSeed(MORE_MOVIES)),
  ];
  expect(movies.length).toBeGreaterThanOrEqual(200);
  expect(new Set(movies.map(({ slug }) => slug)).size).toBe(movies.length);
  expect(new Set(movies.map(({ imdbId }) => imdbId)).size).toBe(movies.length);
  for (const { slug, cover, overview } of movies) {
    expect(slug).toBe(toSlug(slug));
    expect(overview).not.toBe('');
    expect(cover.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    if (cover.license) expect(cover.author).toBeTruthy();
    await access(new URL(`../../../web/public${cover.src}`, import.meta.url));
  }
});
