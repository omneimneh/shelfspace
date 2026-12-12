import type { Prisma } from '../../database/generated/client.ts';
import type { Permission } from '../../database/generated/enums.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import { requireAny } from '../accounts/access.ts';
import { toWords } from '../catalog/search-text.ts';
import {
  AdminMovie,
  PublishStatusType,
  readyDrafts,
} from './admin-movie-type.ts';

const LARGEST_PAGE = 100;
const LAST_OFFSET = 100_000;
const LONGEST_SEARCH = 100;

/** Everyone who works on movies may see drafts. */
const catalogPermissions: Permission[] = [
  'EDIT_MOVIES',
  'PUBLISH_MOVIES',
  'DELETE_MOVIES',
];

type List = {
  where: Prisma.CatalogItemWhereInput;
  limit: number;
  offset: number;
};

const AdminMoviePage = builder.objectRef<List>('AdminMoviePage').implement({
  fields: (t) => ({
    totalCount: t.int({
      resolve: ({ where }, _args, { database }) =>
        database.catalogItem.count({ where }),
    }),
    showsScores: t.boolean({
      description: 'Whether we may show the scores of critics.',
      resolve: (_list, _args, { showCriticScores }) => showCriticScores,
    }),
    readyCount: t.int({
      description: 'How many drafts could go live now, whatever the filter.',
      resolve: (_list, _args, { database }) =>
        database.catalogItem.count({ where: readyDrafts }),
    }),
    movies: t.prismaField({
      type: [AdminMovie],
      // The page size is already counted on `Query.adminMovies`.
      complexity: { field: 1, multiplier: 1 },
      resolve: (query, { where, limit, offset }, _args, { database }) =>
        database.catalogItem.findMany({
          ...query,
          where,
          orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
          take: limit,
          skip: offset,
        }),
    }),
  }),
});

builder.queryFields((t) => ({
  adminMovies: t.field({
    type: AdminMoviePage,
    description: 'Drafts and published movies. The last change comes first.',
    args: {
      status: t.arg({ type: PublishStatusType }),
      search: t.arg.string(),
      limit: t.arg.int({ required: true, defaultValue: 50 }),
      offset: t.arg.int({ required: true, defaultValue: 0 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: async (_root, { status, search, limit, offset }, context) => {
      await requireAny(context, catalogPermissions);
      if (limit < 1 || limit > LARGEST_PAGE)
        throw badInput(`limit must be from 1 to ${LARGEST_PAGE}.`);
      if (offset < 0 || offset > LAST_OFFSET)
        throw badInput(`offset must be from 0 to ${LAST_OFFSET}.`);
      if (search && search.length > LONGEST_SEARCH)
        throw badInput(`search can have up to ${LONGEST_SEARCH} characters.`);
      const words = toWords(search ?? '');
      return {
        where: {
          kind: 'MOVIE' as const,
          ...(status ? { status } : {}),
          AND: words.map((word) => ({ searchText: { contains: word } })),
        },
        limit,
        offset,
      };
    },
  }),
  adminMovie: t.prismaField({
    type: AdminMovie,
    nullable: true,
    args: { id: t.arg.id({ required: true }) },
    resolve: async (query, _root, { id }, context) => {
      await requireAny(context, catalogPermissions);
      if (!isId(id)) return null;
      return context.database.catalogItem.findFirst({
        ...query,
        where: { id, kind: 'MOVIE' },
      });
    },
  }),
  genres: t.stringList({
    description: 'Every genre, also those without a published movie.',
    resolve: async (_root, _args, { database }) => {
      const genres = await database.genre.findMany({
        orderBy: { name: 'asc' },
      });
      return genres.map(({ name }) => name);
    },
  }),
}));
