import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { graphql } from './graphql.ts';
import { FixableError, request } from './request.server.ts';

const query = graphql('{ viewer { name } }');

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://api.test/graphql');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const answer = (body: object) =>
  vi.stubGlobal('fetch', async () => Response.json(body));
const refuse = (code: string) =>
  answer({ errors: [{ message: 'Why not', extensions: { code } }] });

test('returns the data', async () => {
  answer({ data: { viewer: { name: 'Ada' } } });
  expect(await request(query, {})).toEqual({ viewer: { name: 'Ada' } });
});

test.each([
  ['UNAUTHENTICATED', 401],
  ['FORBIDDEN', 403],
  ['SOMETHING_ELSE', 503],
])('turns %s into status %i', async (code, status) => {
  refuse(code);
  await expect(request(query, {})).rejects.toMatchObject({ init: { status } });
});

test('passes on a message that the visitor can act on', async () => {
  refuse('BAD_USER_INPUT');
  await expect(request(query, {})).rejects.toThrow(new FixableError('Why not'));
});

test('hides the message of an unknown error', async () => {
  answer({ errors: [{ message: 'A secret detail' }] });
  await expect(request(query, {})).rejects.toMatchObject({ data: null });
});

test('gives status 503 when the API is down', async () => {
  vi.stubGlobal('fetch', async () => {
    throw new Error('No connection');
  });
  await expect(request(query, {})).rejects.toMatchObject({
    init: { status: 503 },
  });
});
