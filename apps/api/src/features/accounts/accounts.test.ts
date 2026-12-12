import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { SITE, startTestApi, type TestApi } from '../../testing/test-api.ts';
import { ADMIN_ROLE_ID, MEMBER_ROLE_ID } from './default-roles.ts';

const PASSWORD = 'a few random words';
const EMAIL = 'ada@example.com';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.database.user.deleteMany();
  await api.database.verification.deleteMany();
  await api.database.rateLimit.deleteMany();
  await api.database.emailCount.deleteMany();
  api.emails.length = 0;
});

const send = (path: string, body: object, headers = {}) =>
  api.post(`/auth${path}`, body, { origin: SITE, ...headers });

const signUp = (facts = {}) =>
  send('/sign-up/email', {
    name: 'Ada',
    email: EMAIL,
    password: PASSWORD,
    ...facts,
  });

const signIn = (password = PASSWORD, email = EMAIL, headers = {}) =>
  send('/sign-in/email', { email, password }, headers);

/** The token in the newest email. */
const lastToken = () =>
  /token=([\w.-]+)/.exec(api.emails.at(-1)?.text ?? '')?.[1] ?? '';

const confirm = (token = lastToken()) =>
  api.get(`/auth/verify-email?token=${token}`);

async function join() {
  await signUp();
  await confirm();
  const response = await signIn();
  return readCookie(response);
}

function readCookie(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ');
}

async function viewer(cookie?: string) {
  const { data, errors } = await api.query(
    '{ viewer { name role permissions } }',
    cookie ? { cookie } : {},
  );
  if (errors) throw new Error(errors[0]?.message);
  return data?.viewer;
}

test('a new member confirms the email before the first sign-in', async () => {
  const joined = await signUp();
  expect(joined.status).toBe(200);
  expect(joined.headers.getSetCookie()).toEqual([]);

  const early = await signIn();
  expect(early.status).toBe(403);
  expect(readCookie(early)).toBe('');

  const confirmed = await confirm();
  expect(confirmed.status).toBe(200);
  expect(confirmed.headers.getSetCookie()).toEqual([]);

  const response = await signIn();
  expect(response.headers.getSetCookie()[0]).toMatch(/HttpOnly.*SameSite=Lax/);
  expect(await viewer(readCookie(response))).toEqual({
    name: 'Ada',
    role: 'Member',
    permissions: [],
  });
});

test('guests and invented cookies have no viewer', async () => {
  const cookie = await join();
  expect(await viewer()).toBeNull();
  expect(await viewer('better-auth.session_token=invented')).toBeNull();
  const { token } = await api.database.session.findFirstOrThrow();
  expect(await viewer(`better-auth.session_token=${token}`)).toBeNull();
  expect(await viewer(cookie)).not.toBeNull();
});

test('signing up with a known email looks the same and changes nothing', async () => {
  await join();
  const shape = async (response: Response) => {
    const { user, ...rest } = await response.json();
    return [response.status, rest, Object.keys(user).sort()];
  };
  const known = await signUp({ password: 'the password of a thief' });
  expect(api.emails.at(-1)?.subject).toContain('already have');
  const unknown = await signUp({ email: 'new@example.com' });
  expect(await shape(known)).toEqual(await shape(unknown));
  expect((await signIn('the password of a thief')).status).toBe(401);
});

test('a wrong password and an unknown email get the same answer', async () => {
  await join();
  const wrong = await signIn('not the right password');
  const unknown = await signIn(PASSWORD, 'nobody@example.com');
  expect(wrong.status).toBe(401);
  expect(await wrong.json()).toEqual(await unknown.json());
});

test('nobody can choose a role or confirm an email by signing up', async () => {
  await signUp({ roleId: ADMIN_ROLE_ID, emailVerified: true, role: 'Admin' });
  const user = await api.database.user.findFirst();
  expect(user?.roleId ?? MEMBER_ROLE_ID).toBe(MEMBER_ROLE_ID);
  expect(user?.emailVerified ?? false).toBe(false);
});

test('refuses an empty or endless name', async () => {
  for (const name of ['  ', 'x'.repeat(81)])
    expect((await signUp({ name })).status).toBe(400);
  expect(await api.database.user.count()).toBe(0);
});

test('refuses short and endless passwords', async () => {
  expect((await signUp({ password: 'eleven char' })).status).toBe(400);
  expect((await signUp({ password: 'x'.repeat(129) })).status).toBe(400);
  expect(await api.database.user.count()).toBe(0);
});

test('a new password ends every session, and its link works once', async () => {
  const cookie = await join();
  await send('/request-password-reset', { email: EMAIL });
  const token = lastToken();
  const reset = (newPassword: string) =>
    send('/reset-password', { token, newPassword });

  expect((await reset('four other random words')).status).toBe(200);
  expect(await viewer(cookie)).toBeNull();
  expect((await signIn()).status).toBe(401);
  expect((await signIn('four other random words')).status).toBe(200);
  expect((await reset('the password of a thief')).status).toBe(400);
});

test('a reset for an unknown email looks the same and sends nothing', async () => {
  await join();
  const sent = api.emails.length;
  const unknown = await send('/request-password-reset', {
    email: 'nobody@example.com',
  });
  expect(api.emails).toHaveLength(sent);
  const known = await send('/request-password-reset', { email: EMAIL });
  expect(await unknown.json()).toEqual(await known.json());
});

test('signing out ends the session on the server', async () => {
  const cookie = await join();
  await send('/sign-out', {}, { cookie });
  expect(await viewer(cookie)).toBeNull();
});

test('other sites cannot act for a member', async () => {
  const cookie = await join();
  const origin = 'https://evil.example';
  const response = await send('/sign-out', {}, { cookie, origin });
  expect(response.status).toBe(403);
  const hidden = await api.post('/auth/sign-out', {}, { cookie });
  expect(hidden.status).toBe(403);
  expect(await viewer(cookie)).not.toBeNull();
});

test('a suspension ends access at once and blocks sign-in', async () => {
  const cookie = await join();
  await api.database.user.updateMany({ data: { suspendedAt: new Date() } });
  expect(await viewer(cookie)).toBeNull();
  const response = await signIn();
  expect(response.status).toBe(403);
  expect(readCookie(response)).toBe('');
});

test('a new role works without a new sign-in', async () => {
  const cookie = await join();
  await api.database.user.updateMany({ data: { roleId: ADMIN_ROLE_ID } });
  expect(await viewer(cookie)).toMatchObject({
    role: 'Admin',
    permissions: expect.arrayContaining(['MANAGE_ROLES']),
  });
});

test('one visitor cannot guess passwords without end', async () => {
  const from = (address: string) =>
    signIn('a wrong password', EMAIL, { 'x-visitor-address': address });
  const statuses = [];
  for (let count = 0; count < 21; count++)
    statuses.push((await from('203.0.113.1')).status);
  expect(statuses.slice(0, 20)).not.toContain(429);
  expect(statuses[20]).toBe(429);
  expect((await from('203.0.113.2')).status).toBe(401);
});

test.each([
  '/auth/update-user',
  '/auth/change-email',
  '/auth/delete-user',
  '/auth/list-sessions',
  '/auth//sign-in/email',
  '/auth/sign-in/social',
])('%s does not exist', async (path) => {
  const cookie = await join();
  expect((await api.post(path, {}, { cookie, origin: SITE })).status).toBe(404);
  expect((await api.get(path, { cookie })).status).toBe(404);
});

test('stores no password, reset link, or device details in plain text', async () => {
  await join();
  await send('/request-password-reset', { email: EMAIL });
  const [account, verification, session] = await Promise.all([
    api.database.account.findFirstOrThrow(),
    api.database.verification.findFirstOrThrow(),
    api.database.session.findFirstOrThrow(),
  ]);
  expect(account.password).toMatch(/^\$argon2id\$/);
  expect(JSON.stringify(verification)).not.toContain(lastToken());
  expect(session).toMatchObject({ ipAddress: null, userAgent: null });
});

test('emails never repeat the name that someone typed', async () => {
  await signUp({ name: 'Buy now at evil.example' });
  expect(api.emails).toHaveLength(1);
  expect(JSON.stringify(api.emails)).not.toContain('evil.example');
});

test('nobody can flood a stranger by signing in again and again', async () => {
  await signUp();
  const answers = [];
  for (let count = 0; count < 6; count++) answers.push(await signIn());
  expect(api.emails).toHaveLength(3);

  // An answer without an email looks like one with an email.
  const [first, ...others] = await Promise.all(
    answers.map(async (answer) => [answer.status, await answer.json()]),
  );
  for (const other of others) expect(other).toEqual(first);

  await send('/request-password-reset', { email: EMAIL });
  expect(api.emails).toHaveLength(3);
  await signUp({ email: 'mia@example.com' });
  expect(api.emails.at(-1)?.to).toBe('mia@example.com');
});
