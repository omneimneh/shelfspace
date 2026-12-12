import { Permission } from '../../database/generated/enums.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder, type Context } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import {
  coversAll,
  denied,
  requireAny,
  requirePermission,
} from '../accounts/access.ts';
import { PermissionType } from '../accounts/viewer-query.ts';
import type { Viewer } from '../accounts/viewer.ts';
import { isFixedRole, RoleType } from './role-type.ts';

const LONGEST_NAME = 40;

builder.queryField('roles', (t) =>
  t.prismaField({
    type: [RoleType],
    resolve: async (query, _root, _args, context) => {
      await requireAny(context, ['SEE_MEMBERS', 'MANAGE_ROLES']);
      return context.database.role.findMany({
        ...query,
        orderBy: { id: 'asc' },
      });
    },
  }),
);

const RoleInput = builder.inputType('RoleInput', {
  fields: (t) => ({
    name: t.string({ required: true }),
    permissions: t.field({ type: [PermissionType], required: true }),
  }),
});

builder.mutationFields((t) => ({
  createRole: t.prismaField({
    type: RoleType,
    args: { role: t.arg({ type: RoleInput, required: true }) },
    resolve: async (query, _root, { role }, context) => {
      const viewer = await requirePermission(context, 'MANAGE_ROLES');
      const data = await readRole(context, viewer, role);
      return context.database.role.create({ ...query, data });
    },
  }),
  updateRole: t.prismaField({
    type: RoleType,
    args: {
      id: t.arg.id({ required: true }),
      role: t.arg({ type: RoleInput, required: true }),
    },
    resolve: async (query, _root, { id, role }, context) => {
      const viewer = await requirePermission(context, 'MANAGE_ROLES');
      await findChangeableRole(context, viewer, id);
      const data = await readRole(context, viewer, role, id);
      return context.database.role.update({ ...query, where: { id }, data });
    },
  }),
  deleteRole: t.id({
    description: 'Works only when no member has the role. Returns its id.',
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, { id }, context) => {
      const viewer = await requirePermission(context, 'MANAGE_ROLES');
      await findChangeableRole(context, viewer, id);
      const { count } = await context.database.role.deleteMany({
        where: { id, users: { none: {} } },
      });
      if (count === 0) throw badInput('Give its members another role first.');
      return id;
    },
  }),
}));

async function findChangeableRole(
  { database }: Context,
  viewer: Viewer,
  id: string,
) {
  const role = isId(id) && (await database.role.findUnique({ where: { id } }));
  if (!role) throw badInput('This role does not exist anymore.');
  if (isFixedRole(id)) throw denied('This role cannot change.');
  if (!coversAll(viewer, role.permissions))
    throw denied('This role can do more than you, so you cannot change it.');
}

async function readRole(
  { database }: Context,
  viewer: Viewer,
  input: typeof RoleInput.$inferInput,
  id?: string,
) {
  const name = input.name.trim().replace(/\s+/g, ' ');
  if (!name) throw badInput('Enter a name for the role.');
  if (name.length > LONGEST_NAME)
    throw badInput(`Use ${LONGEST_NAME} characters or fewer for the name.`);
  if (!coversAll(viewer, input.permissions))
    throw denied('You can only give permissions that you have.');
  const namesake = await database.role.findFirst({
    where: {
      name: { equals: name, mode: 'insensitive' },
      ...(id ? { NOT: { id } } : {}),
    },
  });
  if (namesake) throw badInput('Another role already has this name.');
  const permissions = Object.values(Permission).filter((permission) =>
    input.permissions.includes(permission),
  );
  return { name, permissions };
}
