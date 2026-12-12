import { afterAll, beforeAll, expect, test } from 'vitest';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

async function titles(args: string) {
  const { data, errors } = await api.query(
    `{ movies${args} { movies { title } } }`,
  );
  if (errors) throw new Error(errors[0]?.message);
  const { movies } = data as { movies: { movies: { title: string }[] } };
  return movies.movies.map(({ title }) => title);
}

test('combines filters', async () => {
  expect(
    await titles(
      '(filter: { genre: "thriller", decade: "1950s" }, sort: OLDEST)',
    ),
  ).toEqual(['Vertigo', 'North by Northwest']);
  expect(await titles('(filter: { genre: "war", service: "mubi" })')).toEqual([
    'Wings',
  ]);
});

test('searches titles, directors, and cast, without accents or case', async () => {
  expect(await titles('(filter: { search: "RUNARSSON" })')).toEqual([
    'Volcano',
  ]);
  expect(await titles('(filter: { search: "audrey hepburn" })')).toEqual([
    'Charade',
  ]);
  expect(await titles(`(filter: { search: "it's wonderful" })`)).toEqual([
    "It's a Wonderful Life",
  ]);
});

test('treats wildcards and quotes in a search as plain text', async () => {
  expect(await titles('(filter: { search: "%" })')).toEqual([]);
  expect(await titles('(filter: { search: "_" })')).toEqual([]);
  expect(await titles(`(filter: { search: "' OR 1=1 --" })`)).toEqual([]);
});

test('pages never repeat or skip a movie', async () => {
  const all = await titles('(limit: 100)');
  const pages = await Promise.all(
    [0, 10, 20, 30].map((offset) => titles(`(limit: 10, offset: ${offset})`)),
  );
  expect(pages.flat()).toEqual(all);
  expect(new Set(all).size).toBe(36);
});

test.each([
  '(limit: 101)',
  '(limit: 0)',
  '(offset: -1)',
  '(filter: { decade: "1955" })',
  `(filter: { search: "${'a'.repeat(101)}" })`,
])('rejects %s', async (args) => {
  const { errors } = await api.query(`{ movies${args} { totalCount } }`);
  expect(errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
});

test('lists choices with the number of movies behind each one', async () => {
  const { data } = await api.query(
    '{ movieFilters { genres { slug movieCount } decades { name movieCount } services { name } } }',
  );
  expect(data?.movieFilters).toMatchObject({
    genres: expect.arrayContaining([{ slug: 'film-noir', movieCount: 2 }]),
    decades: expect.arrayContaining([{ name: '1950s', movieCount: 9 }]),
    services: expect.arrayContaining([{ name: 'Netflix' }]),
  });
});

test('shows everything about one movie', async () => {
  const { data } = await api.query(
    '{ movie(slug: "charade") { directors minutes cast { name role } feature { hook } offers { countryCode service access } } }',
  );
  expect(data?.movie).toMatchObject({
    directors: ['Stanley Donen'],
    minutes: 113,
    feature: { hook: expect.any(String) },
    offers: expect.arrayContaining([
      { countryCode: 'US', service: 'Prime Video', access: 'SUBSCRIPTION' },
    ]),
  });
});

test('finds nothing for an unknown movie', async () => {
  expect(await api.query('{ movie(slug: "nope") { title } }')).toEqual({
    data: { movie: null },
  });
});

test('suggests movies for a reason, and never the same movie', async () => {
  const { data } = await api.query(
    '{ movie(slug: "north-by-northwest") { related { reason name movies { slug } } } }',
  );
  type Group = { reason: string; name: string; movies: { slug: string }[] };
  const { movie } = data as { movie: { related: Group[] } };
  const { related } = movie;
  expect(related[0]).toMatchObject({
    reason: 'DIRECTOR',
    name: 'Alfred Hitchcock',
  });
  expect(related.map(({ name }) => name)).toContain('Cary Grant');
  for (const { movies } of related) {
    expect(movies.length).toBeGreaterThan(0);
    expect(movies).not.toContainEqual({ slug: 'north-by-northwest' });
  }
});

const scoreQuery =
  '{ movies(limit: 100) { movies { scores { rottenTomatoes metacritic } } } movieFilters { sorts } }';

test('critic scores and their sort stay hidden by default', async () => {
  const hidden = await api.query(scoreQuery);
  expect(JSON.stringify(hidden)).not.toMatch(/\d|CRITICS/);
  const { errors } = await api.query(
    '{ movies(sort: CRITICS) { totalCount } }',
  );
  expect(errors?.[0]?.message).toBe('This sort is not available.');
});

test('shows critic scores when the switch is on', async () => {
  const shown = await api.query(scoreQuery, { showCriticScores: true });
  expect(shown.data).toMatchObject({
    movies: {
      movies: expect.arrayContaining([
        { scores: { rottenTomatoes: 100, metacritic: 95 } },
      ]),
    },
    movieFilters: { sorts: ['CRITICS', 'NEWEST', 'OLDEST', 'TITLE'] },
  });
});

test('a draft appears nowhere', async () => {
  const slug = 'vertigo';
  const where = { kind_slug: { kind: 'MOVIE' as const, slug } };
  await api.database.catalogItem.update({ where, data: { status: 'DRAFT' } });
  try {
    const result = await api.query(`{
      movie(slug: "${slug}") { title }
      movies(limit: 100) { totalCount movies { title } }
      search: movies(filter: { search: "${slug}" }) { totalCount }
      featuredMovies { title }
      movieFilters { decades { name movieCount } }
      other: movie(slug: "psycho") { related { movies { title } } }
    }`);
    expect(result.errors).toBeUndefined();
    expect(JSON.stringify(result)).not.toContain('Vertigo');
    expect(result.data).toMatchObject({
      movie: null,
      movies: { totalCount: 35 },
      search: { totalCount: 0 },
      movieFilters: {
        decades: expect.arrayContaining([{ name: '1950s', movieCount: 8 }]),
      },
    });
  } finally {
    await api.database.catalogItem.update({
      where,
      data: { status: 'PUBLISHED' },
    });
  }
});
