import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';

let api: TestApi;
let mia: TestMember;
let sam: TestMember;

beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.database.user.deleteMany();
  mia = await addMember(api, 'Mia');
  sam = await addMember(api, 'Sam');
});

const ask = (who: TestMember | null, query: string) =>
  api.query(query, who ? { cookie: who.cookie } : {});
const put = (who: TestMember | null, slug: string, list: string | null) =>
  ask(who, `mutation { setList(slug: "${slug}", list: ${list}) }`);
const codeOf = ({ errors }: Awaited<ReturnType<typeof ask>>) =>
  errors?.[0]?.extensions?.code;

async function slugsOn(who: TestMember, list: string) {
  const { data } = await ask(
    who,
    `{ viewer { list(name: ${list}) { totalCount entries { movie { slug } } } } }`,
  );
  const { viewer } = data as {
    viewer: {
      list: { totalCount: number; entries: { movie: { slug: string } }[] };
    };
  };
  const slugs = viewer.list.entries.map(({ movie }) => movie.slug);
  expect(viewer.list.totalCount).toBe(slugs.length);
  return slugs;
}

test('a member keeps movies on a list, newest first', async () => {
  await put(mia, 'charade', 'WATCHLIST');
  const { data } = await put(mia, 'vertigo', 'WATCHLIST');
  expect(data).toEqual({ setList: 'WATCHLIST' });
  expect(await slugsOn(mia, 'WATCHLIST')).toEqual(['vertigo', 'charade']);
});

test('a watched movie leaves the watchlist', async () => {
  await put(mia, 'charade', 'WATCHLIST');
  await put(mia, 'charade', 'WATCHED');
  expect(await slugsOn(mia, 'WATCHLIST')).toEqual([]);
  expect(await slugsOn(mia, 'WATCHED')).toEqual(['charade']);
});

test('removing works, even twice', async () => {
  await put(mia, 'charade', 'WATCHLIST');
  expect((await put(mia, 'charade', null)).data).toEqual({ setList: null });
  expect((await put(mia, 'charade', null)).data).toEqual({ setList: null });
  expect(await slugsOn(mia, 'WATCHLIST')).toEqual([]);
});

test('nobody sees or changes the list of someone else', async () => {
  await put(mia, 'charade', 'WATCHLIST');
  await put(sam, 'charade', null);
  expect(await slugsOn(sam, 'WATCHLIST')).toEqual([]);
  expect(await slugsOn(mia, 'WATCHLIST')).toEqual(['charade']);
});

test('tells which of some movies are listed', async () => {
  await put(mia, 'charade', 'WATCHED');
  const query =
    '{ viewer { listed(slugs: ["charade", "vertigo", "unknown"]) { list movie { slug } } } }';
  const entry = { list: 'WATCHED', movie: { slug: 'charade' } };
  expect((await ask(mia, query)).data).toEqual({ viewer: { listed: [entry] } });
  expect((await ask(sam, query)).data).toEqual({ viewer: { listed: [] } });
  expect((await ask(null, query)).data).toEqual({ viewer: null });
});

test('guests and suspended members cannot change a list', async () => {
  expect(codeOf(await put(null, 'charade', 'WATCHLIST'))).toBe(
    'UNAUTHENTICATED',
  );
  await api.database.user.update({
    where: { id: mia.id },
    data: { suspendedAt: new Date() },
  });
  expect(codeOf(await put(mia, 'charade', 'WATCHLIST'))).toBe(
    'UNAUTHENTICATED',
  );
  expect(await api.database.listEntry.count()).toBe(0);
});

test('a movie that is taken down also leaves the lists', async () => {
  await put(mia, 'charade', 'WATCHLIST');
  const setStatus = (status: 'DRAFT' | 'PUBLISHED') =>
    api.database.catalogItem.updateMany({
      where: { slug: 'charade' },
      data: { status },
    });
  await setStatus('DRAFT');
  try {
    expect(await slugsOn(mia, 'WATCHLIST')).toEqual([]);
    // The same answer as for an unknown movie, so drafts stay secret.
    const draft = await put(mia, 'charade', 'WATCHED');
    const unknown = await put(mia, 'no-such-movie', 'WATCHED');
    expect(codeOf(draft)).toBe('BAD_USER_INPUT');
    expect(draft.errors?.[0]?.message).toBe(unknown.errors?.[0]?.message);
  } finally {
    await setStatus('PUBLISHED');
  }
  expect(await slugsOn(mia, 'WATCHLIST')).toEqual(['charade']);
});

test.each(['limit: 0', 'limit: 101', 'offset: -1'])(
  'rejects a page with %s',
  async (args) => {
    const query = `{ viewer { list(name: WATCHED, ${args}) { totalCount } } }`;
    expect(codeOf(await ask(mia, query))).toBe('BAD_USER_INPUT');
  },
);
