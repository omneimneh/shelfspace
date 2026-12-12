import { expect, test, vi } from 'vitest';
import { makeMovie } from '../../testing/make-movie.ts';
import { loadPage, type MoviePage, toPage } from './pages.ts';
import { addPage, describeShown, removeMovie } from './shown-movies.ts';

const makeMovies = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, index) =>
    makeMovie({ slug: `movie-${from + index}` }),
  );

const open = (address: string, count = 1000) => {
  const load = vi.fn(async ({ limit, offset }) => ({
    movies: makeMovies(offset, Math.min(offset + limit, count)),
    count,
  }));
  const url = new URL(address, 'https://example.com');
  return { load, page: loadPage(url, load) };
};

test('a later page makes one request, with only its own movies', async () => {
  const { load, page } = open('/movies?genre=noir&page=13', 340);
  expect(await page).toMatchObject({
    list: '/movies?genre=noir',
    page: 13,
    lastPage: 15,
    count: 340,
  });
  expect(load.mock.calls).toEqual([[{ limit: 24, offset: 288 }]]);
});

test.each(['', '?page=-2', '?page=many', '?page='])(
  'opens the first page for %j',
  async (query) => {
    const { load, page } = open(`/movies${query}`);
    expect((await page).page).toBe(1);
    expect(load).toHaveBeenCalledWith({ limit: 24, offset: 0 });
  },
);

test('a page that is too high goes to the last one', async () => {
  const answer = await open('/movies?q=a&page=99', 30).page.catch(
    (error) => error,
  );
  expect(answer.headers.get('location')).toBe('/movies?q=a&page=2');
  expect((await open('/movies?page=1', 0).page).lastPage).toBe(1);
});

test('never asks the API to skip more than it allows', async () => {
  const { load, page } = open('/movies?page=99999', 50_000);
  expect((await page).page).toBe((await page).lastPage);
  expect(load.mock.calls[0]?.[0].offset).toBeLessThanOrEqual(10_000);
});

test('adds a page to an address with and without a query', () => {
  expect(toPage('/movies?', 2)).toBe('/movies?page=2');
  expect(toPage('/movies?q=a', 2)).toBe('/movies?q=a&page=2');
});

const makePage = (page: number, movies: MoviePage['movies']): MoviePage => ({
  list: '/movies?',
  page,
  lastPage: 20,
  count: 480,
  movies,
});
const slugs = ({ movies }: { movies: MoviePage['movies'] }) =>
  movies.map(({ slug }) => slug);

test('joins the next and the previous page without repeats', () => {
  let shown = addPage(null, makePage(13, makeMovies(4, 6)));
  // One movie moved to the next page since then.
  shown = addPage(shown, makePage(14, makeMovies(5, 8)));
  shown = addPage(shown, makePage(12, makeMovies(2, 5)));
  expect(shown).toMatchObject({ first: 12, last: 14 });
  expect(slugs(shown)).toEqual([2, 3, 4, 5, 6, 7].map((n) => `movie-${n}`));
});

test('starts again for another list, and for a page far away', () => {
  const shown = addPage(null, makePage(1, makeMovies(0, 3)));
  const other = { ...makePage(2, makeMovies(5, 6)), list: '/movies?q=a' };
  expect(slugs(addPage(shown, other))).toEqual(['movie-5']);
  expect(addPage(shown, makePage(9, makeMovies(5, 6)))).toMatchObject({
    first: 9,
    last: 9,
  });
});

test('fills the gap after a movie leaves the list', () => {
  const shown = addPage(null, makePage(1, makeMovies(0, 3)));
  const now = addPage(
    removeMovie(shown, 'movie-1'),
    makePage(1, [...makeMovies(0, 1), ...makeMovies(2, 4)]),
  );
  expect(slugs(now)).toEqual(['movie-0', 'movie-2', 'movie-3']);
});

test('says which movies are on screen', () => {
  expect(describeShown(1, 24, 306)).toBe('Showing 24 of 306 movies');
  expect(describeShown(13, 18, 306)).toBe('Showing movies 289 to 306 of 306');
});
