import { afterEach, expect, test, vi } from 'vitest';
import { makeMovie } from '../../testing/make-movie.ts';
import { stubApi } from '../../testing/stub-api.ts';

// Each test starts without the movies that the last one left in memory.
async function getHomeData() {
  vi.resetModules();
  return (await import('./home-data.server.ts')).getHomeData();
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('loads every movie, even when the API needs several pages', async () => {
  stubApi({
    AllMovies: ({ offset }) => ({
      movies: {
        totalCount: 150,
        movies: Array.from({ length: offset === 0 ? 100 : 50 }, (_, index) =>
          makeMovie({ slug: `movie-${Number(offset) + index}` }),
        ),
      },
    }),
    FeaturedMovies: () => ({ featuredMovies: [] }),
  });
  const { movies } = await getHomeData();
  expect(new Set(movies.map(({ slug }) => slug)).size).toBe(150);
});

test('features movies with a frame and their first three actors', async () => {
  const feature = {
    hook: 'He never stopped.',
    thumbnailSrc: '/small.webp',
    focus: '50% 50%',
    focusSmall: '50% 0%',
    scene: { src: '/large.webp' },
  };
  const cast = ['A', 'B', 'C', 'D'].map((name) => ({ name }));
  stubApi({
    AllMovies: () => ({ movies: { totalCount: 0, movies: [] } }),
    FeaturedMovies: () => ({
      featuredMovies: [
        { ...makeMovie(), cast, feature },
        { ...makeMovie(), cast, feature: null },
      ],
    }),
  });
  const { featured } = await getHomeData();
  expect(featured).toHaveLength(1);
  expect(featured[0]).toMatchObject({
    cast: ['A', 'B', 'C'],
    scene: { src: '/large.webp', thumbnail: '/small.webp' },
  });
});
