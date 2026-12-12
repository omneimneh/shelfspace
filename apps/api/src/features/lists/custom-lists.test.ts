import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';

let api: TestApi;
let mia: TestMember;
let sam: TestMember;

beforeAll(async () => {
  api = await startTestApi();
  mia = await addMember(api, 'Mia');
  sam = await addMember(api, 'Sam');
});
afterAll(() => api.stop());
beforeEach(() => api.database.customList.deleteMany());

async function ask(who: TestMember | null, query: string, variables = {}) {
  const response = await api.request(
    { query, variables },
    who ? { cookie: who.cookie } : {},
  );
  const { data, errors } = await response.json();
  return {
    result: data && Object.values(data)[0],
    message: errors?.[0]?.message,
    code: errors?.[0]?.extensions?.code,
  };
}

const create = (who: TestMember | null, name: string, slug?: string) =>
  ask(
    who,
    'mutation ($name: String!, $slug: String) { createCustomList(name: $name, slug: $slug) { id name movieCount } }',
    { name, slug },
  );
const put = (who: TestMember | null, id: string, slug: string, isOn = true) =>
  ask(
    who,
    'mutation ($id: ID!, $slug: String!, $isOn: Boolean!) { putOnCustomList(id: $id, slug: $slug, isOn: $isOn) }',
    { id, slug, isOn },
  );
const rename = (who: TestMember | null, id: string, name: string) =>
  ask(
    who,
    'mutation ($id: ID!, $name: String!) { renameCustomList(id: $id, name: $name) { name } }',
    { id, name },
  );
const remove = (who: TestMember | null, id: string) =>
  ask(who, 'mutation ($id: ID!) { deleteCustomList(id: $id) }', { id });

async function slugsOn(who: TestMember, id: string) {
  const { result } = await ask(
    who,
    'query ($id: ID!) { viewer { customList(id: $id) { movieCount movies { slug } } } }',
    { id },
  );
  return result.customList?.movies.map(({ slug }: { slug: string }) => slug);
}

test('a member makes a list, fills it, and renames it', async () => {
  const { result: list } = await create(mia, '  Rainy   Sundays ', 'charade');
  expect(list).toMatchObject({ name: 'Rainy Sundays', movieCount: 1 });
  expect((await put(mia, list.id, 'vertigo')).result).toBe(true);
  await put(mia, list.id, 'vertigo');
  expect(await slugsOn(mia, list.id)).toEqual(['vertigo', 'charade']);

  expect((await rename(mia, list.id, 'rainy sundays')).result).toEqual({
    name: 'rainy sundays',
  });
  expect((await put(mia, list.id, 'charade', false)).result).toBe(false);
  expect(await slugsOn(mia, list.id)).toEqual(['vertigo']);

  const { result } = await ask(
    mia,
    '{ viewer { customLists { name } customListsWith(slug: "vertigo") } }',
  );
  expect(result).toEqual({
    customLists: [{ name: 'rainy sundays' }],
    customListsWith: [list.id],
  });
  expect((await remove(mia, list.id)).result).toBe(list.id);
  expect(await api.database.customListEntry.count()).toBe(0);
});

test('nobody can see or change the list of someone else', async () => {
  const { result: list } = await create(mia, 'Secret', 'charade');
  const unknown = '00000000-0000-7000-8000-00000000dead';
  expect(await slugsOn(sam, list.id)).toBeUndefined();
  for (const change of [
    (id: string) => put(sam, id, 'vertigo'),
    (id: string) => put(sam, id, 'charade', false),
    (id: string) => rename(sam, id, 'Mine'),
    (id: string) => remove(sam, id),
  ]) {
    const answer = await change(list.id);
    expect(answer.code).toBe('BAD_USER_INPUT');
    expect(answer).toEqual(await change(unknown));
    expect(answer).toEqual(await change('not-an-id'));
  }
  expect(await slugsOn(mia, list.id)).toEqual(['charade']);
});

test('guests cannot make or change lists', async () => {
  const { result: list } = await create(mia, 'Mine');
  for (const { code } of [
    await create(null, 'Mine'),
    await put(null, list.id, 'charade'),
    await rename(null, list.id, 'x'),
    await remove(null, list.id),
  ])
    expect(code).toBe('UNAUTHENTICATED');
});

test('refuses empty, long, and repeated names, and unknown movies', async () => {
  await create(mia, 'Noir');
  expect((await create(mia, ' ')).message).toMatch(/Enter a name/);
  expect((await create(mia, 'x'.repeat(61))).message).toMatch(/60/);
  expect((await create(mia, 'NOIR')).message).toMatch(/already/);
  expect((await create(mia, 'Other', 'no-such-movie')).message).toMatch(
    /do not have/,
  );
  // Another member may use the same name.
  expect((await create(sam, 'Noir')).result.name).toBe('Noir');
  expect(await api.database.customList.count()).toBe(2);
});

test('limits how many lists one member can have', async () => {
  await api.database.customList.createMany({
    data: Array.from({ length: 50 }, (_, index) => ({
      userId: mia.id,
      name: `List ${index}`,
    })),
  });
  expect((await create(mia, 'One more')).message).toMatch(/50/);
  expect((await create(sam, 'First')).result.name).toBe('First');
});

test('a movie that is taken down leaves the list until it returns', async () => {
  const { result: list } = await create(mia, 'Mine', 'charade');
  const setStatus = (status: 'DRAFT' | 'PUBLISHED') =>
    api.database.catalogItem.updateMany({
      where: { slug: 'charade' },
      data: { status },
    });
  await setStatus('DRAFT');
  expect(await slugsOn(mia, list.id)).toEqual([]);
  await setStatus('PUBLISHED');
  expect(await slugsOn(mia, list.id)).toEqual(['charade']);
});
