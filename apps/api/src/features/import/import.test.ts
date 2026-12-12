import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';
import { CURATOR_ROLE_ID } from '../accounts/default-roles.ts';

let api: TestApi;
let cora: TestMember;
let mia: TestMember;
beforeAll(async () => {
  api = await startTestApi();
  cora = await addMember(api, 'Cora', CURATOR_ROLE_ID);
  mia = await addMember(api, 'Mia');
});
afterAll(() => api.stop());
beforeEach(async () => {
  await api.database.catalogItem.deleteMany({
    where: { title: { startsWith: 'Test' } },
  });
});

async function run(query: string, who: TestMember | null = cora) {
  const { data, errors } = await api.query(
    query,
    who ? { cookie: who.cookie } : {},
  );
  return {
    result: data ? Object.values(data)[0] : undefined,
    code: errors?.[0]?.extensions?.code,
    message: errors?.[0]?.message,
  };
}

const find = (ids: string) =>
  `{ findOpenMovies(ids: ${ids}) { wikidataId title match { kind movie { slug } } } }`;
const add = (ids: string) =>
  `mutation { importMovies(wikidataIds: ${ids}) { id title status gaps genre poster { src license author } cast { name role } } }`;

test('compares found movies with the catalog', async () => {
  const { result } = await run(find('["Q1", "Q2", "Q3", "Q4"]'));
  const movie = { slug: 'vertigo' };
  expect(result).toMatchObject([
    { wikidataId: 'Q1', match: null },
    { wikidataId: 'Q2', match: { kind: 'POSSIBLE', movie } },
    { wikidataId: 'Q3', match: { kind: 'SAME', movie } },
    { wikidataId: 'Q4', match: { kind: 'OTHER_VERSION', movie } },
  ]);
});

test('compares the rows of a file, and keeps their order', async () => {
  const { result } = await run(
    '{ matchMovies(movies: [{ title: "Nothing", year: 1950 }, { title: "VERTIGO!", year: 1959 }]) { kind } }',
  );
  expect(result).toEqual([null, { kind: 'POSSIBLE' }]);
});

test('imports a movie as a draft with a poster and its credit', async () => {
  const { result } = await run(add('["Q1"]'));
  expect(result).toMatchObject([
    {
      title: 'Test Import',
      status: 'DRAFT',
      gaps: ['SYNOPSIS'],
      genre: 'Mystery',
      poster: { license: 'CC_BY_4', author: 'Pat Painter' },
      cast: [{ name: 'Al Actor', role: 'The Butler' }],
    },
  ]);
  const [{ poster }] = result as [{ poster: { src: string } }];
  expect((await api.get(poster.src)).status).toBe(200);
});

test('never imports a movie twice', async () => {
  await run(add('["Q1"]'));
  const { code, message } = await run(add('["Q1"]'));
  expect(code).toBe('BAD_USER_INPUT');
  expect(message).toBe('Test Import already has this IMDb page.');
});

test('imports without a poster when there is no free one', async () => {
  const { result } = await run(add('["Q5"]'));
  expect(result).toMatchObject([{ gaps: ['SYNOPSIS', 'POSTER'] }]);
});

test('fills in only what a movie misses', async () => {
  const { id } = await api.database.catalogItem.create({
    data: {
      kind: 'MOVIE',
      slug: 'test-old',
      title: 'Test Old',
      year: 1950,
      overview: '',
      glow: '#ffffff',
      searchText: 'test old',
      genre: { connect: { name: 'Drama' } },
      movie: { create: { minutes: 77 } },
    },
  });
  const { result } = await run(
    `mutation { completeMovie(id: "${id}", wikidataId: "Q1") { title minutes imdbId countries directors poster { file } } }`,
  );
  expect(result).toEqual({
    title: 'Test Old',
    minutes: 77,
    imdbId: 'tt8888881',
    countries: ['France'],
    directors: ['Dee Rector'],
    poster: { file: 'Test poster' },
  });
  // Visitors can search for the people that it added.
  const { searchText } = await api.database.catalogItem.findUniqueOrThrow({
    where: { id },
  });
  expect(searchText).toBe('test old dee rector al actor');
});

test('a curator who cannot publish cannot complete a live movie', async () => {
  const { id: roleId } = await api.database.role.create({
    data: { name: 'Editor', permissions: ['EDIT_MOVIES'] },
  });
  const eli = await addMember(api, 'Eli', roleId);
  const { id } = await api.database.catalogItem.findFirstOrThrow({
    where: { slug: 'vertigo' },
  });
  const { code } = await run(
    `mutation { completeMovie(id: "${id}", wikidataId: "Q2") { id } }`,
    eli,
  );
  expect(code).toBe('FORBIDDEN');
});

test.each([
  ['too many ids', find(JSON.stringify(Array(31).fill('Q1')))],
  ['an id that could be a command', find('["Q1|Q2"]')],
  ['too many imports', add(JSON.stringify(Array(6).fill('Q1')))],
  ['an IMDb id as a Wikidata id', add('["tt0052357"]')],
])('refuses %s', async (_name, query) => {
  expect((await run(query)).code).toBe('BAD_USER_INPUT');
});

test('only editors can search and import', async () => {
  for (const query of [
    find('["Q1"]'),
    add('["Q1"]'),
    '{ matchMovies(movies: []) { kind } }',
    'mutation { completeMovie(id: "x", wikidataId: "Q1") { id } }',
  ]) {
    expect((await run(query, null)).code).toBe('UNAUTHENTICATED');
    expect((await run(query, mia)).code).toBe('FORBIDDEN');
  }
});
