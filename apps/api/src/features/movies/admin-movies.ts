import type { Prisma } from '../../database/generated/client.ts';
import type { Permission } from '../../database/generated/enums.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import { requireAny } from '../accounts/access.ts';
import {
  AdminMovie,
  PublishStatusType,
  readyDrafts,
} from './admin-movie-type.ts';
import { yearsOfDecade } from './decades.ts';
import { findWords } from './find-words.ts';

const LARGEST_PAGE = 100;
const LAST_OFFSET = 100_000;

/** Everyone who works on movies may see drafts. */
const catalogPermissions: Permission[] = [
  'EDIT_MOVIES',
  'PUBLISH_MOVIES',
  'DELETE_MOVIES',
];

/** Facts that a movie can lack, and how to find those movies. */
const missing = {
  SYNOPSIS: { overview: '' },
  POSTER: { coverId: null },
  TRAILER: { movie: { trailerId: null } },
  LENGTH: { movie: { minutes: null } },
  IMDB_LINK: { movie: { imdbId: null } },
} satisfies Record<string, Prisma.CatalogItemWhereInput>;

const MissingFact = builder.enumType('MissingFact', {
  values: Object.keys(missing) as (keyof typeof missing)[],
});

/** Each one ends with the id, so pages never repeat or skip a movie. */
const orders = {
  CHANGED: [{ updatedAt: 'desc' }, { id: 'desc' }],
  ADDED: [{ createdAt: 'desc' }, { id: 'desc' }],
  TITLE: [{ title: 'asc' }, { id: 'asc' }],
  NEWEST: [{ year: 'desc' }, { id: 'asc' }],
  OLDEST: [{ year: 'asc' }, { id: 'asc' }],
} satisfies Record<string, Prisma.CatalogItemOrderByWithRelationInput[]>;

const AdminMovieSort = builder.enumType('AdminMovieSort', {
  values: Object.keys(orders) as (keyof typeof orders)[],
});

type List = {
  where: Prisma.CatalogItemWhereInput;
  sort: keyof typeof orders;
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
      resolve: (query, { where, sort, limit, offset }, _args, { database }) =>
        database.catalogItem.findMany({
          ...query,
          where,
          orderBy: orders[sort],
          take: limit,
          skip: offset,
        }),
    }),
  }),
});

builder.queryFields((t) => ({
  adminMovies: t.field({
    type: AdminMoviePage,
    description: 'Drafts and published movies.',
    args: {
      status: t.arg({ type: PublishStatusType }),
      search: t.arg.string(),
      genre: t.arg.string({ description: 'The name of a genre.' }),
      decade: t.arg.string({ description: 'Such as `1950s`.' }),
      missing: t.arg({ type: MissingFact }),
      sort: t.arg({
        type: AdminMovieSort,
        required: true,
        defaultValue: 'CHANGED',
      }),
      limit: t.arg.int({ required: true, defaultValue: 50 }),
      offset: t.arg.int({ required: true, defaultValue: 0 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: async (_root, args, context) => {
      const { status, search, genre, decade, sort, limit, offset } = args;
      await requireAny(context, catalogPermissions);
      if (limit < 1 || limit > LARGEST_PAGE)
        throw badInput(`limit must be from 1 to ${LARGEST_PAGE}.`);
      if (offset < 0 || offset > LAST_OFFSET)
        throw badInput(`offset must be from 0 to ${LAST_OFFSET}.`);
      const years = decade ? yearsOfDecade(decade) : undefined;
      if (years === null) throw badInput('decade must look like 1950s.');
      return {
        where: {
          kind: 'MOVIE' as const,
          ...(status ? { status } : {}),
          ...(genre ? { genre: { name: genre } } : {}),
          ...(years ? { year: years } : {}),
          ...(args.missing ? missing[args.missing] : {}),
          ...(search ? { AND: findWords(search) } : {}),
        },
        sort,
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
