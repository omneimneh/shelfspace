import type { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { requirePermission } from '../accounts/access.ts';
import { MemberType } from './member-type.ts';

const LARGEST_PAGE = 100;
const LAST_OFFSET = 100_000;
const LONGEST_SEARCH = 100;

const MemberPage = builder
  .objectRef<{
    where: Prisma.UserWhereInput;
    limit: number;
    offset: number;
  }>('MemberPage')
  .implement({
    fields: (t) => ({
      totalCount: t.int({
        resolve: ({ where }, _args, { database }) =>
          database.user.count({ where }),
      }),
      members: t.prismaField({
        type: [MemberType],
        // The page size is already counted on `Query.members`.
        complexity: { field: 1, multiplier: 1 },
        resolve: (query, { where, limit, offset }, _args, { database }) =>
          database.user.findMany({
            ...query,
            where,
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: limit,
            skip: offset,
          }),
      }),
    }),
  });

builder.queryField('members', (t) =>
  t.field({
    type: MemberPage,
    description: 'The newest members come first.',
    args: {
      search: t.arg.string({ description: 'Part of a name or an email.' }),
      limit: t.arg.int({ required: true, defaultValue: 50 }),
      offset: t.arg.int({ required: true, defaultValue: 0 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: async (_root, { search, limit, offset }, context) => {
      await requirePermission(context, 'SEE_MEMBERS');
      if (limit < 1 || limit > LARGEST_PAGE)
        throw badInput(`limit must be from 1 to ${LARGEST_PAGE}.`);
      if (offset < 0 || offset > LAST_OFFSET)
        throw badInput(`offset must be from 0 to ${LAST_OFFSET}.`);
      const text = search?.trim() ?? '';
      if (text.length > LONGEST_SEARCH)
        throw badInput(`search can have up to ${LONGEST_SEARCH} characters.`);
      const contains = { contains: text, mode: 'insensitive' } as const;
      return {
        where: text ? { OR: [{ name: contains }, { email: contains }] } : {},
        limit,
        offset,
      };
    },
  }),
);
