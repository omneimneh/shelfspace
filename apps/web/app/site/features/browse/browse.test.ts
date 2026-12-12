import { afterEach, expect, test, vi } from 'vitest';
import { makeMovie } from '../../testing/make-movie.ts';
import { stubApi } from '../../testing/stub-api.ts';
import type { MovieFilters } from '../catalog/catalog.server.ts';
import { browseMovies } from './browse.server.ts';
import { describeSelection } from './describe.ts';
import { readSelection } from './selection.ts';

const filters: MovieFilters = {
  genres: [{ slug: 'film-noir', name: 'Film noir', movieCount: 2 }],
  decades: [{ slug: '1940s', name: '1940s', movieCount: 2 }],
  services: [{ slug: 'apple-tv', name: 'Apple TV', movieCount: 2 }],
  countries: [{ slug: 'south-korea', name: 'South Korea', movieCount: 1 }],
  sorts: ['NEWEST', 'OLDEST', 'TITLE'],
};
const read = (query: string) =>
  readSelection(new URLSearchParams(query), filters);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('reads choices from the address', () => {
  const { genre, decade, service, words, sort } = read(
    'genre=film-noir&decade=1940s&service=apple-tv&q=+gilda+&sort=title',
  );
  expect(genre.picked?.name).toBe('Film noir');
  expect(decade.picked?.name).toBe('1940s');
  expect(service.picked?.name).toBe('Apple TV');
  expect(words).toBe('gilda');
  expect(sort).toBe('TITLE');
});

test('sends the fine filters to the API', async () => {
  const calls = stubApi({
    MovieFilters: () => ({ movieFilters: filters }),
    Browse: () => ({ movies: { totalCount: 0, movies: [] } }),
  });
  vi.resetModules();
  const { browseMovies: browse } = await import('./browse.server.ts');
  await browse(
    new URLSearchParams(
      'country=south-korea&length=short&access=rent-or-buy&trailer=yes',
    ),
  );
  expect(calls.at(-1)?.variables.filter).toMatchObject({
    country: 'South Korea',
    minMinutes: null,
    maxMinutes: 89,
    access: 'RENT_OR_BUY',
    hasTrailer: true,
  });
});

test('ignores empty and unknown choices', () => {
  const selection = read('genre=nope&decade=&sort=critics&page=-3');
  expect(selection.genre.picked).toBeUndefined();
  expect(selection.decade.picked).toBeUndefined();
  expect(selection.sort).toBe('NEWEST');
  expect(selection.page).toBe(1);
});

test('limits long searches and large page numbers', () => {
  const { words, page } = read(`q=${'a'.repeat(500)}&page=999999`);
  expect(words).toHaveLength(100);
  expect(page).toBe(40);
});

test('loads every page up to the current one', async () => {
  const calls = stubApi({
    MovieFilters: () => ({ movieFilters: filters }),
    Browse: ({ offset, limit }) => ({
      movies: {
        totalCount: 60,
        movies: Array.from({ length: Number(limit) }, (_, index) =>
          makeMovie({ slug: `movie-${Number(offset) + index}` }),
        ),
      },
    }),
  });
  const result = await browseMovies(
    new URLSearchParams('genre=film-noir&page=2'),
  );
  expect(new Set(result.movies.map(({ slug }) => slug)).size).toBe(48);
  expect(result.nextPage).toBe(3);
  expect(calls.filter(({ name }) => name === 'Browse')).toMatchObject([
    {
      variables: {
        offset: 0,
        limit: 48,
        filter: { genre: 'film-noir', decade: null },
      },
    },
  ]);
});

test('answers with status 503 when the API is down', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  stubApi({});
  await expect(browseMovies(new URLSearchParams())).rejects.toMatchObject({
    init: { status: 503 },
  });
});

test('describes the selection', () => {
  expect(describeSelection({})).toBe('All movies');
  expect(
    describeSelection({ genre: 'War', decade: '1940s', service: 'MUBI' }),
  ).toBe('War movies from the 1940s on MUBI');
  expect(describeSelection({ words: 'grant' })).toBe('Movies matching “grant”');
});
