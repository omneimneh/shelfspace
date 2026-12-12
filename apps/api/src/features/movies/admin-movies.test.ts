import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { makeImage } from '../../testing/make-image.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';
import { ADMIN_ROLE_ID } from '../accounts/default-roles.ts';

let api: TestApi;
let admin: TestMember;
let editor: TestMember;
let mia: TestMember;

beforeAll(async () => {
  api = await startTestApi();
  const { id } = await api.database.role.create({
    data: { name: 'Editor', permissions: ['EDIT_MOVIES'] },
  });
  admin = await addMember(api, 'Ada', ADMIN_ROLE_ID);
  editor = await addMember(api, 'Eli', id);
  mia = await addMember(api, 'Mia');
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.database.catalogItem.deleteMany({
    where: { title: { startsWith: 'Test' } },
  });
});

const FIELDS =
  'id slug title status gaps genre glow directors cast { name role } imdbId trailerId poster { src width height license }';

/** Sends a mutation with variables, as the site does. */
async function run(
  who: TestMember | null,
  query: string,
  variables: object = {},
) {
  const response = await api.request(
    { query, variables },
    who ? { cookie: who.cookie } : {},
  );
  const { data, errors } = await response.json();
  return {
    result: data && Object.values(data)[0],
    code: errors?.[0]?.extensions?.code,
    message: errors?.[0]?.message,
  };
}

const facts = (changes = {}) => ({
  title: 'Test Movie',
  year: 1959,
  genre: 'Thriller',
  overview: 'Someone runs.',
  countries: ['United States'],
  directors: ['Alfred Hitchcock'],
  writers: [],
  composers: [],
  cast: [{ name: 'Cary Grant', role: 'Roger' }, { name: ' ' }],
  ...changes,
});
const create = (who: TestMember | null, changes = {}) =>
  run(
    who,
    `mutation ($movie: MovieInput!) { createMovie(movie: $movie) { ${FIELDS} } }`,
    { movie: facts(changes) },
  );
const update = (who: TestMember | null, id: string, changes = {}) =>
  run(
    who,
    `mutation ($id: ID!, $movie: MovieInput!) { updateMovie(id: $id, movie: $movie) { ${FIELDS} } }`,
    { id, movie: facts(changes) },
  );
const act = (
  who: TestMember | null,
  name: 'publishMovie' | 'unpublishMovie' | 'deleteMovie',
  id: string,
) =>
  run(
    who,
    `mutation ($id: ID!) { ${name}(id: $id) ${name === 'deleteMovie' ? '' : '{ status }'} }`,
    { id },
  );
async function poster() {
  const response = await api.upload(makeImage(), admin.cookie);
  const { name }: { name: string } = await response.json();
  return {
    upload: name,
    file: 'Test poster',
    author: 'Someone',
    source: 'https://example.com/poster',
    license: 'CC_BY_SA_4',
  };
}
const isPublic = async (slug: string) =>
  (await run(null, `{ movie(slug: "${slug}") { title } }`)).result !== null;

test('a new movie is a draft that visitors cannot see', async () => {
  const { result } = await create(editor, {
    imdbId: 'https://www.imdb.com/title/tt9999999/',
    trailerId: 'https://youtu.be/P0wNBe_dHVE',
    overview: '',
  });
  expect(result).toMatchObject({
    slug: 'test-movie',
    status: 'DRAFT',
    gaps: ['SYNOPSIS', 'POSTER'],
    imdbId: 'tt9999999',
    trailerId: 'P0wNBe_dHVE',
    cast: [{ name: 'Cary Grant', role: 'Roger' }],
    poster: null,
  });
  expect(await isPublic('test-movie')).toBe(false);
});

test('a complete movie goes live, and can be hidden again', async () => {
  const { result } = await create(admin, { poster: await poster() });
  expect(result.poster).toMatchObject({
    width: 440,
    height: 660,
    license: 'CC_BY_SA_4',
  });
  expect((await act(admin, 'publishMovie', result.id)).result).toEqual({
    status: 'PUBLISHED',
  });
  expect(await isPublic(result.slug)).toBe(true);
  await act(admin, 'unpublishMovie', result.id);
  expect(await isPublic(result.slug)).toBe(false);
});

test('a movie with gaps never goes live', async () => {
  const { result } = await create(admin);
  const { message } = await act(admin, 'publishMovie', result.id);
  expect(message).toBe('Visitors need a poster first.');
});

test('a live movie stays complete', async () => {
  const { result } = await create(admin, { poster: await poster() });
  await act(admin, 'publishMovie', result.id);
  const { code } = await update(admin, result.id, { overview: ' ' });
  expect(code).toBe('BAD_USER_INPUT');
});

test('publishes every ready draft at once', async () => {
  await create(admin, { title: 'Test Ready', poster: await poster() });
  await create(admin, { title: 'Test Gap' });
  const count = 'mutation { publishReadyMovies }';
  expect((await run(admin, count)).result).toBe(1);
  expect(await isPublic('test-gap')).toBe(false);
});

test('changes a movie, and keeps its address and poster', async () => {
  const { result } = await create(editor, { poster: await poster() });
  const changed = await update(editor, result.id, {
    title: 'Test Renamed',
    directors: ['Stanley Donen', 'Stanley  Donen'],
    cast: [],
  });
  expect(changed.result).toMatchObject({
    slug: 'test-movie',
    title: 'Test Renamed',
    directors: ['Stanley Donen'],
    cast: [],
    poster: { src: result.poster.src },
  });
  const search = await run(
    editor,
    '{ adminMovies(search: "renamed donen") { totalCount } }',
  );
  expect(search.result).toEqual({ totalCount: 1 });
});

test('a new poster replaces the file of the old one', async () => {
  const { result } = await create(admin, { poster: await poster() });
  const changed = await update(admin, result.id, { poster: await poster() });
  expect((await api.get(result.poster.src)).status).toBe(404);
  expect((await api.get(changed.result.poster.src)).status).toBe(200);
  await act(admin, 'deleteMovie', result.id);
  expect((await api.get(changed.result.poster.src)).status).toBe(404);
});

test('the store cleans up uploads that no movie uses', async () => {
  const [used, forgotten] = [await poster(), await poster()];
  const { result } = await create(editor, { poster: used });
  api.images.cleanUp();
  expect((await api.get(result.poster.src)).status).toBe(200);
  const { message } = await create(editor, { poster: forgotten });
  expect(message).toBe('Choose the poster again.');
});

test('a movie is not saved when its poster cannot be kept', async () => {
  const keep = vi.spyOn(api.images, 'keep').mockRejectedValue(new Error('No'));
  const { message } = await create(editor, { poster: await poster() });
  keep.mockRestore();
  expect(message).toBe('Unexpected error.');
  const title = 'Test Movie';
  expect(await api.database.catalogItem.count({ where: { title } })).toBe(0);
});

test('two movies cannot share one uploaded file', async () => {
  const shared = await poster();
  await create(admin, { poster: shared });
  const { message } = await create(admin, { poster: shared });
  expect(message).toBe('Choose the poster again.');
});

test('movies with one title get different addresses', async () => {
  const slugs = [];
  for (let count = 0; count < 3; count++)
    slugs.push((await create(editor)).result.slug);
  expect(slugs).toEqual(['test-movie', 'test-movie-1959', 'test-movie-1959-2']);
});

test('deletes a movie for good, with its images', async () => {
  const before = await api.database.image.count();
  const { result } = await create(admin, { poster: await poster() });
  expect((await act(admin, 'deleteMovie', result.id)).result).toBe(result.id);
  expect(await api.database.image.count()).toBe(before);
  expect((await act(admin, 'deleteMovie', result.id)).code).toBe(
    'BAD_USER_INPUT',
  );
});

test('guests and members cannot see or change drafts', async () => {
  const { result } = await create(admin);
  const list = '{ adminMovies { totalCount } }';
  const one = `{ adminMovie(id: "${result.id}") { title } }`;
  for (const [who, code] of [
    [null, 'UNAUTHENTICATED'],
    [mia, 'FORBIDDEN'],
  ] as const) {
    expect((await run(who, list)).code).toBe(code);
    expect((await run(who, one)).code).toBe(code);
    expect((await create(who)).code).toBe(code);
    expect((await update(who, result.id)).code).toBe(code);
    for (const name of [
      'publishMovie',
      'unpublishMovie',
      'deleteMovie',
    ] as const)
      expect((await act(who, name, result.id)).code).toBe(code);
    expect((await run(who, 'mutation { publishReadyMovies }')).code).toBe(code);
  }
});

test('an editor cannot publish, delete, or change a live movie', async () => {
  const { result } = await create(admin, { poster: await poster() });
  expect((await act(editor, 'publishMovie', result.id)).code).toBe('FORBIDDEN');
  expect((await act(editor, 'deleteMovie', result.id)).code).toBe('FORBIDDEN');
  await act(admin, 'publishMovie', result.id);
  expect((await update(editor, result.id)).code).toBe('FORBIDDEN');
  expect((await act(editor, 'unpublishMovie', result.id)).code).toBe(
    'FORBIDDEN',
  );
});

test.each([
  ['an empty title', { title: ' ' }],
  ['a year before film', { year: 1700 }],
  ['an unknown genre', { genre: 'Nothing' }],
  ['a length of zero', { minutes: 0 }],
  ['another site as IMDb', { imdbId: 'https://evil.example/tt0053125' }],
  ['a taken IMDb page', { imdbId: 'tt0053125' }],
  ['a glow that is not a color', { glow: 'red;}' }],
  [
    'a source that runs code',
    {
      poster: {
        file: 'x',
        source: 'javascript:alert(1)',
        license: 'CC0',
      },
    },
  ],
  [
    'a license without the author it asks for',
    {
      poster: { file: 'x', source: 'https://example.com', license: 'CC_BY_4' },
    },
  ],
  [
    'a path as an upload',
    {
      poster: {
        upload: '../../.env',
        file: 'x',
        source: 'https://example.com',
        license: 'CC0',
      },
    },
  ],
])('refuses %s', async (_name, changes) => {
  expect((await create(admin, changes)).code).toBe('BAD_USER_INPUT');
});

test('finds movies by what they lack, and sorts them', async () => {
  const find = async (args: string) => {
    const { result } = await run(
      admin,
      `{ adminMovies(limit: 100, ${args}) { movies { title year genre trailerId } } }`,
    );
    return result.movies as {
      title: string;
      year: number;
      genre: string;
      trailerId: string | null;
    }[];
  };
  const lacking = await find('missing: TRAILER, sort: TITLE');
  expect(lacking.length).toBeGreaterThan(1);
  expect(lacking.every(({ trailerId }) => !trailerId)).toBe(true);
  const years = (await find('genre: "Thriller", sort: OLDEST')).map(
    ({ year }) => year,
  );
  expect(years.length).toBeGreaterThan(1);
  expect(years).toEqual([...years].sort());
  for (const { year } of await find('decade: "1950s"'))
    expect(Math.floor(year / 10)).toBe(195);
});
