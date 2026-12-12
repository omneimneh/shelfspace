import { afterAll, beforeAll, expect, test } from 'vitest';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

async function deal(seed: string, limit = 12) {
  const { data } = await api.query(
    `{ shuffledMovies(seed: "${seed}", limit: ${limit}) { slug } }`,
  );
  const { shuffledMovies } = data as { shuffledMovies: { slug: string }[] };
  return shuffledMovies.map(({ slug }) => slug);
}

test('one seed deals the same movies, and another deals new ones', async () => {
  const hand = await deal('friday');
  expect(new Set(hand).size).toBe(12);
  expect(await deal('friday')).toEqual(hand);
  expect(await deal('saturday')).not.toEqual(hand);
});

test('never deals a draft', async () => {
  const setStatus = (status: 'DRAFT' | 'PUBLISHED') =>
    api.database.catalogItem.updateMany({
      where: { slug: 'charade' },
      data: { status },
    });
  await setStatus('DRAFT');
  try {
    const all = await deal('friday', 50);
    expect(all).toHaveLength(35);
    expect(all).not.toContain('charade');
  } finally {
    await setStatus('PUBLISHED');
  }
});

test.each(['seed: "a", limit: 51', `seed: "${'a'.repeat(41)}"`])(
  'rejects %s',
  async (args) => {
    const { errors } = await api.query(`{ shuffledMovies(${args}) { slug } }`);
    expect(errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
  },
);
