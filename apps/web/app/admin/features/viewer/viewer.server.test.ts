import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { requireViewer } from './viewer.server.ts';

beforeEach(() => vi.stubEnv('API_URL', 'http://api.test/graphql'));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const answer = (body: object) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(body)),
  );
const visit = (cookie = 'better-auth.session_token=abc') =>
  new Request('http://site.test/admin/members?q=ada', { headers: { cookie } });

async function expectSignIn(promise: Promise<unknown>) {
  const response = await promise.catch((error: unknown) => error);
  if (!(response instanceof Response)) throw new Error('Expected a redirect.');
  expect(response.status).toBe(302);
  expect(response.headers.get('location')).toBe(
    '/sign-in?next=%2Fadmin%2Fmembers%3Fq%3Dada',
  );
}

test('guests go to sign in, without a call to the API', async () => {
  answer({});
  await expectSignIn(requireViewer(visit('theme=dark')));
  expect(fetch).not.toHaveBeenCalled();
});

test('people with an old session go to sign in', async () => {
  answer({ data: { viewer: null } });
  await expectSignIn(requireViewer(visit()));
  answer({
    errors: [{ message: 'No', extensions: { code: 'UNAUTHENTICATED' } }],
  });
  await expectSignIn(requireViewer(visit()));
});

test('members without a permission are refused', async () => {
  answer({ data: { viewer: { name: 'Mia', permissions: [] } } });
  await expect(requireViewer(visit())).rejects.toMatchObject({
    init: { status: 403 },
  });
});

test('members with a permission come in', async () => {
  const viewer = { name: 'Ada', permissions: ['SEE_MEMBERS'] };
  answer({ data: { viewer } });
  expect(await requireViewer(visit())).toEqual(viewer);
});
