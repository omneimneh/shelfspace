import type { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder, type Context } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import { coversAll, denied, requirePermission } from '../accounts/access.ts';
import { ADMIN_ROLE_ID } from '../accounts/default-roles.ts';
import { MemberType } from './member-type.ts';

type Transaction = Prisma.TransactionClient;

builder.mutationFields((t) => ({
  setMemberRole: t.prismaField({
    type: MemberType,
    args: {
      memberId: t.arg.id({ required: true }),
      roleId: t.arg.id({ required: true }),
    },
    resolve: (query, _root, { memberId, roleId }, context) =>
      change(context, memberId, async (database, { viewer, member }) => {
        const role =
          isId(roleId) &&
          (await database.role.findUnique({ where: { id: roleId } }));
        if (!role) throw badInput('This role does not exist anymore.');
        if (!coversAll(viewer, role.permissions))
          throw denied('You can only give permissions that you have.');
        // Anyone can sign up with the address of someone important.
        if (!member.emailVerified)
          throw badInput('This member has not confirmed the email yet.');
        if (roleId !== ADMIN_ROLE_ID) await keepAnAdmin(database, memberId);
        return database.user.update({
          ...query,
          where: { id: memberId },
          data: { roleId },
        });
      }),
  }),
  suspendMember: t.prismaField({
    type: MemberType,
    description: 'Signs the member out everywhere, and blocks signing in.',
    args: { memberId: t.arg.id({ required: true }) },
    resolve: (query, _root, { memberId }, context) =>
      change(context, memberId, async (database, { viewer }) => {
        if (memberId === viewer.id)
          throw badInput('You cannot suspend yourself.');
        await keepAnAdmin(database, memberId);
        await database.session.deleteMany({ where: { userId: memberId } });
        return database.user.update({
          ...query,
          where: { id: memberId },
          data: { suspendedAt: new Date() },
        });
      }),
  }),
  restoreMember: t.prismaField({
    type: MemberType,
    args: { memberId: t.arg.id({ required: true }) },
    resolve: (query, _root, { memberId }, context) =>
      change(context, memberId, (database) =>
        database.user.update({
          ...query,
          where: { id: memberId },
          data: { suspendedAt: null },
        }),
      ),
  }),
}));

type People = {
  viewer: Awaited<ReturnType<typeof requirePermission>>;
  member: { emailVerified: boolean };
};

/** Checks the permission, and that the member cannot do more than the viewer. */
async function change<Result>(
  context: Context,
  memberId: string,
  run: (database: Transaction, people: People) => Promise<Result>,
) {
  const viewer = await requirePermission(context, 'MANAGE_MEMBERS');
  return context.database.$transaction(async (database) => {
    // One change at a time. Two at once could each see another admin.
    await database.$queryRaw`
      SELECT 1 FROM "Role" WHERE "id" = ${ADMIN_ROLE_ID}::uuid FOR UPDATE`;
    const member =
      isId(memberId) &&
      (await database.user.findUnique({
        where: { id: memberId },
        select: { emailVerified: true, role: true },
      }));
    if (!member) throw badInput('This member does not exist anymore.');
    if (!coversAll(viewer, member.role.permissions))
      throw denied('This member can do more than you.');
    return run(database, { viewer, member });
  });
}

async function keepAnAdmin(database: Transaction, memberId: string) {
  const admins = await database.user.findMany({
    where: { roleId: ADMIN_ROLE_ID, suspendedAt: null },
    select: { id: true },
    take: 2,
  });
  if (admins.length === 1 && admins[0]?.id === memberId)
    throw badInput(
      'This is the last admin, so someone else must be one first.',
    );
}
