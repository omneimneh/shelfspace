import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { postAuth } from './auth.server.ts';
import { getViewer } from './viewer.server.ts';

const SESSION = 'better-auth.session_token=abc.def';

let sent: { url: string; init: RequestInit }[];
let answer: () => Response;

beforeEach(() => {
  sent = [];
  answer = () => Response.json({});
  vi.stubEnv('API_URL', 'http://api.test/graphql');
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit) => {
    sent.push({ url: String(url), init });
    return answer();
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const visit = (headers: Record<string, string>) =>
  new Request('http://site.test/sign-in', { headers });

test('passes on only the session cookie and the real origin', async () => {
  const request = visit({
    cookie: `theme=dark; ${SESSION}; other=1`,
    origin: 'http://site.test',
  });
  await postAuth(request, '/sign-out');
  expect(sent[0]?.url).toBe('http://api.test/auth/sign-out');
  expect(sent[0]?.init.headers).toEqual({
    'content-type': 'application/json',
    cookie: SESSION,
    origin: 'http://site.test',
  });
});

test('believes a visitor address only from the header we chose', async () => {
  const request = visit({
    'x-visitor-address': '198.51.100.1',
    'x-real-ip': '203.0.113.1',
  });
  await postAuth(request, '/sign-in/email');
  expect(sent[0]?.init.headers).not.toHaveProperty('x-visitor-address');

  vi.stubEnv('VISITOR_ADDRESS_HEADER', 'x-real-ip');
  await postAuth(request, '/sign-in/email');
  expect(sent[1]?.init.headers).toHaveProperty(
    'x-visitor-address',
    '203.0.113.1',
  );
});

test('returns the new cookies in an answer that nobody may store', async () => {
  answer = () =>
    Response.json({}, { headers: { 'set-cookie': `${SESSION}; HttpOnly` } });
  const { ok, headers } = await postAuth(visit({}), '/sign-in/email');
  expect(ok).toBe(true);
  expect(headers.getSetCookie()).toEqual([`${SESSION}; HttpOnly`]);
  expect(headers.get('cache-control')).toBe('no-store');
});

test('explains a refusal by its code', async () => {
  answer = () => Response.json({ code: 'INVALID_TOKEN' }, { status: 400 });
  expect(await postAuth(visit({}), '/reset-password')).toMatchObject({
    ok: false,
    code: 'INVALID_TOKEN',
  });
  answer = () => new Response('Slow down', { status: 429 });
  expect(await postAuth(visit({}), '/sign-in/email')).toMatchObject({
    code: 'TOO_MANY_TRIES',
  });
});

test('a broken API gives a page with status 503', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  answer = () => new Response(null, { status: 500 });
  await expect(postAuth(visit({}), '/sign-in/email')).rejects.toMatchObject({
    init: { status: 503 },
  });
});

test('guests have no viewer, and the API is not asked', async () => {
  expect(await getViewer(visit({ cookie: 'theme=dark' }))).toBeNull();
  expect(sent).toEqual([]);
});

test('members see the admin link only with a permission', async () => {
  const viewer = (permissions: string[]) => {
    answer = () =>
      Response.json({ data: { viewer: { name: 'Ada', permissions } } });
    return getViewer(visit({ cookie: SESSION }));
  };
  expect(await viewer([])).toEqual({ name: 'Ada', canOpenAdmin: false });
  expect(await viewer(['EDIT_MOVIES'])).toEqual({
    name: 'Ada',
    canOpenAdmin: true,
  });
});
