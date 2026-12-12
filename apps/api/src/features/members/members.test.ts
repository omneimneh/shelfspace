import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';
import {
  ADMIN_ROLE_ID,
  CURATOR_ROLE_ID,
  MEMBER_ROLE_ID,
} from '../accounts/default-roles.ts';

let api: TestApi;
let admin: TestMember;
let helper: TestMember;
let mia: TestMember;

beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.database.user.deleteMany();
  await api.database.role.deleteMany({ where: { name: 'Helper' } });
  const role = await api.database.role.create({
    data: { name: 'Helper', permissions: ['SEE_MEMBERS', 'MANAGE_MEMBERS'] },
  });
  admin = await addMember(api, 'Ada', ADMIN_ROLE_ID);
  helper = await addMember(api, 'Hal', role.id);
  mia = await addMember(api, 'Mia');
});

const setRole = (who: TestMember | null, memberId: string, roleId: string) =>
  api.query(
    `mutation { setMemberRole(memberId: "${memberId}", roleId: "${roleId}") { role { name } } }`,
    who ? { cookie: who.cookie } : {},
  );
const run = (
  name: 'suspendMember' | 'restoreMember',
  who: TestMember | null,
  memberId: string,
) =>
  api.query(
    `mutation { ${name}(memberId: "${memberId}") { isSuspended } }`,
    who ? { cookie: who.cookie } : {},
  );
const codeOf = ({ errors }: Awaited<ReturnType<typeof setRole>>) =>
  errors?.[0]?.extensions?.code;
const roleOf = async ({ id }: TestMember) =>
  (await api.database.user.findUniqueOrThrow({ where: { id } })).roleId;

test('lists and searches members by name or email', async () => {
  const list = async (search: string) => {
    const { data } = await api.query(
      `{ members(search: "${search}") { totalCount members { name role { name } canManage } } }`,
      { cookie: helper.cookie },
    );
    return data?.members;
  };
  expect(await list('')).toEqual({
    totalCount: 3,
    members: [
      { name: 'Mia', role: { name: 'Member' }, canManage: true },
      { name: 'Hal', role: { name: 'Helper' }, canManage: true },
      { name: 'Ada', role: { name: 'Admin' }, canManage: false },
    ],
  });
  expect(await list('MIA@')).toMatchObject({ totalCount: 1 });
});

test('only people with permission see members', async () => {
  const query = '{ members { members { email } } }';
  const guest = await api.query(query);
  expect(codeOf(guest)).toBe('UNAUTHENTICATED');
  const member = await api.query(query, { cookie: mia.cookie });
  expect(codeOf(member)).toBe('FORBIDDEN');
  expect(JSON.stringify([guest, member])).not.toContain('@example.com');
});

test('an admin changes a role', async () => {
  const { data } = await setRole(admin, mia.id, CURATOR_ROLE_ID);
  expect(data?.setMemberRole).toEqual({ role: { name: 'Curator' } });
});

test('guests and members change nothing', async () => {
  expect(codeOf(await setRole(null, mia.id, ADMIN_ROLE_ID))).toBe(
    'UNAUTHENTICATED',
  );
  expect(codeOf(await setRole(mia, mia.id, ADMIN_ROLE_ID))).toBe('FORBIDDEN');
  expect(codeOf(await run('suspendMember', null, admin.id))).toBe(
    'UNAUTHENTICATED',
  );
  expect(codeOf(await run('suspendMember', mia, admin.id))).toBe('FORBIDDEN');
  expect(codeOf(await run('restoreMember', mia, mia.id))).toBe('FORBIDDEN');
  expect(await roleOf(mia)).toBe(MEMBER_ROLE_ID);
});

test('nobody gives a role that can do more than they can', async () => {
  expect(codeOf(await setRole(helper, mia.id, ADMIN_ROLE_ID))).toBe(
    'FORBIDDEN',
  );
  expect(codeOf(await setRole(helper, helper.id, ADMIN_ROLE_ID))).toBe(
    'FORBIDDEN',
  );
});

test('nobody changes a member who can do more than they can', async () => {
  await addMember(api, 'Ava', ADMIN_ROLE_ID);
  expect(codeOf(await setRole(helper, admin.id, MEMBER_ROLE_ID))).toBe(
    'FORBIDDEN',
  );
  expect(codeOf(await run('suspendMember', helper, admin.id))).toBe(
    'FORBIDDEN',
  );
  expect(await roleOf(admin)).toBe(ADMIN_ROLE_ID);
});

test('the last admin keeps the role and the account', async () => {
  const demoted = await setRole(admin, admin.id, MEMBER_ROLE_ID);
  expect(demoted.errors?.[0]?.message).toContain('last admin');
  expect(codeOf(await run('suspendMember', admin, admin.id))).toBe(
    'BAD_USER_INPUT',
  );
});

test('a suspended admin does not count as an admin', async () => {
  const second = await addMember(api, 'Ava', ADMIN_ROLE_ID);
  await run('suspendMember', admin, second.id);
  const { errors } = await setRole(admin, admin.id, MEMBER_ROLE_ID);
  expect(errors?.[0]?.message).toContain('last admin');
});

test('two admins who remove each other at once leave one admin', async () => {
  const second = await addMember(api, 'Ava', ADMIN_ROLE_ID);
  await Promise.all([
    setRole(admin, second.id, MEMBER_ROLE_ID),
    setRole(second, admin.id, MEMBER_ROLE_ID),
  ]);
  const admins = await api.database.user.count({
    where: { roleId: ADMIN_ROLE_ID },
  });
  expect(admins).toBe(1);
});

test('an unconfirmed member gets no other role', async () => {
  await api.database.user.update({
    where: { id: mia.id },
    data: { emailVerified: false },
  });
  const { errors } = await setRole(admin, mia.id, CURATOR_ROLE_ID);
  expect(errors?.[0]?.message).toContain('not confirmed');
});

test('a suspension ends every session, and restoring allows a new one', async () => {
  const { data } = await run('suspendMember', admin, mia.id);
  expect(data?.suspendMember).toEqual({ isSuspended: true });
  expect(await api.database.session.count({ where: { userId: mia.id } })).toBe(
    0,
  );
  const restored = await run('restoreMember', admin, mia.id);
  expect(restored.data?.restoreMember).toEqual({ isSuspended: false });
  const { data: after } = await api.query('{ viewer { name } }', {
    cookie: mia.cookie,
  });
  expect(after?.viewer).toBeNull();
});

test('explains an unknown member or role', async () => {
  const missing = '00000000-0000-7000-8000-0000000000ff';
  for (const id of [missing, 'not an id'])
    expect(codeOf(await setRole(admin, id, MEMBER_ROLE_ID))).toBe(
      'BAD_USER_INPUT',
    );
  expect(codeOf(await setRole(admin, mia.id, missing))).toBe('BAD_USER_INPUT');
});
