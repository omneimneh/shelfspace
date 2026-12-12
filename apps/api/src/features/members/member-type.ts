import { builder } from '../../graphql/builder.ts';
import { coversAll } from '../accounts/access.ts';

export const MemberType = builder.prismaObject('User', {
  name: 'Member',
  select: { id: true, role: { select: { permissions: true } } },
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    email: t.exposeString('email'),
    isConfirmed: t.exposeBoolean('emailVerified', {
      description: 'Whether the member opened the link in our email.',
    }),
    isSuspended: t.boolean({
      select: { suspendedAt: true },
      resolve: ({ suspendedAt }) => suspendedAt !== null,
    }),
    joinedAt: t.string({
      description: 'An ISO 8601 time.',
      select: { createdAt: true },
      resolve: ({ createdAt }) => createdAt.toISOString(),
    }),
    role: t.relation('role'),
    canManage: t.boolean({
      description: 'Whether the viewer may change or suspend this member.',
      resolve: async ({ role }, _args, context) => {
        const viewer = await context.viewer();
        if (!viewer?.permissions.includes('MANAGE_MEMBERS')) return false;
        return coversAll(viewer, role.permissions);
      },
    }),
  }),
});
