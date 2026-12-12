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
  const { id } = await api.database.role.create({
    data: { name: 'Helper', permissions: ['MANAGE_ROLES', 'EDIT_MOVIES'] },
  });
  admin = await addMember(api, 'Ada', ADMIN_ROLE_ID);
  helper = await addMember(api, 'Hal', id);
  mia = await addMember(api, 'Mia');
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.database.role.deleteMany({
    where: { name: { notIn: ['Member', 'Curator', 'Admin', 'Helper'] } },
  });
});

const ask = (who: TestMember | null, query: string) =>
  api.query(query, who ? { cookie: who.cookie } : {});
const create = (who: TestMember | null, name: string, permissions = '') =>
  ask(
    who,
    `mutation { createRole(role: { name: "${name}", permissions: [${permissions}] }) { id name permissions memberCount } }`,
  );
const update = (
  who: TestMember | null,
  id: string,
  name: string,
  permissions = '',
) =>
  ask(
    who,
    `mutation { updateRole(id: "${id}", role: { name: "${name}", permissions: [${permissions}] }) { name permissions } }`,
  );
const remove = (who: TestMember | null, id: string) =>
  ask(who, `mutation { deleteRole(id: "${id}") }`);
const codeOf = ({ errors }: Awaited<ReturnType<typeof ask>>) =>
  errors?.[0]?.extensions?.code;

test('lists the roles with what they can do', async () => {
  const { data } = await ask(
    helper,
    '{ roles { name memberCount isFixed canGrant } }',
  );
  expect(data?.roles).toEqual([
    { name: 'Member', memberCount: 1, isFixed: true, canGrant: true },
    { name: 'Curator', memberCount: 0, isFixed: false, canGrant: false },
    { name: 'Admin', memberCount: 1, isFixed: true, canGrant: false },
    { name: 'Helper', memberCount: 1, isFixed: false, canGrant: true },
  ]);
  expect(codeOf(await ask(mia, '{ roles { name } }'))).toBe('FORBIDDEN');
  expect(codeOf(await ask(null, '{ roles { name } }'))).toBe('UNAUTHENTICATED');
});

test('an admin creates, changes, and deletes a role', async () => {
  const { data } = await create(admin, '  Night   editor ', 'EDIT_MOVIES');
  expect(data?.createRole).toMatchObject({
    name: 'Night editor',
    permissions: ['EDIT_MOVIES'],
    memberCount: 0,
  });
  const { id } = await api.database.role.findUniqueOrThrow({
    where: { name: 'Night editor' },
  });
  const changed = await update(
    admin,
    id,
    'Night editor',
    'PUBLISH_MOVIES, PUBLISH_MOVIES, EDIT_MOVIES',
  );
  expect(changed.data?.updateRole).toEqual({
    name: 'Night editor',
    permissions: ['EDIT_MOVIES', 'PUBLISH_MOVIES'],
  });
  expect((await remove(admin, id)).data?.deleteRole).toBe(id);
});

test('guests and members cannot change roles', async () => {
  for (const [who, code] of [
    [null, 'UNAUTHENTICATED'],
    [mia, 'FORBIDDEN'],
  ] as const) {
    expect(codeOf(await create(who, 'Mine'))).toBe(code);
    expect(codeOf(await update(who, CURATOR_ROLE_ID, 'Mine'))).toBe(code);
    expect(codeOf(await remove(who, CURATOR_ROLE_ID))).toBe(code);
  }
});

test('nobody grants or removes a permission that they lack', async () => {
  expect(codeOf(await create(helper, 'Strong', 'DELETE_MOVIES'))).toBe(
    'FORBIDDEN',
  );
  // Curators can publish, and the helper cannot.
  expect(codeOf(await update(helper, CURATOR_ROLE_ID, 'Curator'))).toBe(
    'FORBIDDEN',
  );
  expect(codeOf(await remove(helper, CURATOR_ROLE_ID))).toBe('FORBIDDEN');
});

test('the Member and Admin roles never change', async () => {
  for (const id of [MEMBER_ROLE_ID, ADMIN_ROLE_ID]) {
    expect(codeOf(await update(admin, id, 'New', 'EDIT_MOVIES'))).toBe(
      'FORBIDDEN',
    );
    expect(codeOf(await remove(admin, id))).toBe('FORBIDDEN');
  }
});

test('a role with members stays', async () => {
  const role = await api.database.user.findUniqueOrThrow({
    where: { id: helper.id },
  });
  const { errors } = await remove(admin, role.roleId);
  expect(errors?.[0]?.message).toBe('Give its members another role first.');
});

test('refuses names that are empty, long, or taken', async () => {
  for (const name of ['  ', 'x'.repeat(41), 'ADMIN'])
    expect(codeOf(await create(admin, name))).toBe('BAD_USER_INPUT');
});
