import { Permission } from '../../database/generated/enums.ts';
import { builder } from '../../graphql/builder.ts';
import { coversAll } from '../accounts/access.ts';
import { ADMIN_ROLE_ID, MEMBER_ROLE_ID } from '../accounts/default-roles.ts';
import { PermissionType } from '../accounts/viewer-query.ts';

/**
 * Everyone who signs up gets the Member role, so it must never grant anything.
 * The Admin role keeps every permission, so nobody can lock everyone out.
 */
export const isFixedRole = (id: string) =>
  id === MEMBER_ROLE_ID || id === ADMIN_ROLE_ID;

export const RoleType = builder.prismaObject('Role', {
  select: { id: true, permissions: true },
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    permissions: t.field({
      type: [PermissionType],
      resolve: ({ permissions }) =>
        Object.values(Permission).filter((name) => permissions.includes(name)),
    }),
    memberCount: t.relationCount('users'),
    isFixed: t.boolean({
      description: 'Member and Admin can never change.',
      resolve: ({ id }) => isFixedRole(id),
    }),
    canGrant: t.boolean({
      description: 'Whether the viewer has every permission of this role.',
      resolve: async ({ permissions }, _args, context) => {
        const viewer = await context.viewer();
        return viewer !== null && coversAll(viewer, permissions);
      },
    }),
  }),
});
