import { printSchema } from 'graphql';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { connectDatabase } from '../database/database.ts';
import { startTestApi, type TestApi } from '../testing/test-api.ts';
import { createTestOpenData } from '../testing/open-data.ts';
import { schema } from './schema.ts';
import { createGraphQLServer } from './server.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

// The site checks its queries against this file. Run `vitest -u` to update it.
test('schema.graphql matches the API', async () => {
  await expect(`${printSchema(schema)}\n`).toMatchFileSnapshot(
    '../../schema.graphql',
  );
});

test('refuses a query that asks for too much', async () => {
  const fields = 'related { movies { title poster { src } } }';
  const { data, errors } = await api.query(
    `{ movies(limit: 100) { movies { ${fields} } } }`,
  );
  expect(data?.movies).toBeUndefined();
  expect(errors?.[0]?.message).toMatch(/complexity/i);
});

test('refuses a query that nests too deeply', async () => {
  const nested = (depth: number): string =>
    depth ? `related { movies { ${nested(depth - 1)} } }` : 'title';
  const { errors } = await api.query(
    `{ movie(slug: "vertigo") { ${nested(5)} } }`,
  );
  expect(errors?.[0]?.message).toMatch(/depth|complexity/i);
});

test('refuses a large request', async () => {
  const response = await api.request({ query: `#${'x'.repeat(40_000)}` });
  expect(response.status).toBe(413);
});

test('never explains an internal error', async () => {
  const database = connectDatabase(
    'postgresql://someone:hidden-password@127.0.0.1:1/nothing',
  );
  const server = createGraphQLServer({
    database,
    auth: api.auth,
    images: api.images,
    openData: createTestOpenData(),
    showCriticScores: false,
    isProduction: true,
    log: false,
  });
  const query = '{ movies { totalCount } }';
  const response = await server.fetch(
    `http://api.test/graphql?query=${encodeURIComponent(query)}`,
  );
  const text = await response.text();
  expect(text).toContain('Unexpected error.');
  expect(text).not.toMatch(/hidden-password|127\.0\.0\.1|prisma/i);
});

test('every table is locked to everyone except its owner', async () => {
  const open = await api.database.$queryRaw`
    SELECT relname FROM pg_class
    WHERE relnamespace = 'public'::regnamespace
      AND relkind = 'r' AND NOT relrowsecurity`;
  expect(open).toEqual([]);
});
