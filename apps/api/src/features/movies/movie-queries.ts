import type { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { yearsOfDecade } from './decades.ts';
import { findWords } from './find-words.ts';
import { MovieSort, orderBy, sortsFor } from './movie-sort.ts';
import { AccessEnum, Movie } from './movie-type.ts';

const LARGEST_PAGE = 100;
const LAST_OFFSET = 10_000;
/** In minutes. No movie is longer, so it stands for no limit. */
const LONGEST_MOVIE = 100_000;

const MovieFilter = builder.inputType('MovieFilter', {
  fields: (t) => ({
    genre: t.string({ description: 'A slug from `movieFilters.genres`.' }),
    decade: t.string({ description: 'Such as `1950s`.' }),
    service: t.string({ description: 'A slug from `movieFilters.services`.' }),
    access: t.field({
      type: AccessEnum,
      description: 'How to watch it. With `service`, it is about that service.',
    }),
    country: t.string({ description: 'A name from `movieFilters.countries`.' }),
    minMinutes: t.int(),
    maxMinutes: t.int(),
    hasTrailer: t.boolean(),
    search: t.string({
      description: 'Every word must be in the title, a director, or the cast.',
    }),
  }),
});

type Filter = typeof MovieFilter.$inferInput;

const MoviePage = builder.objectRef<{
  where: Prisma.CatalogItemWhereInput;
  list: Pick<Prisma.CatalogItemFindManyArgs, 'orderBy' | 'skip' | 'take'>;
}>('MoviePage');
MoviePage.implement({
  fields: (t) => ({
    totalCount: t.int({
      resolve: ({ where }, _args, { database }) =>
        database.catalogItem.count({ where }),
    }),
    movies: t.prismaField({
      type: [Movie],
      // The page size is already counted on `Query.movies`.
      complexity: { field: 1, multiplier: 1 },
      resolve: (query, { where, list }, _args, { database }) =>
        database.catalogItem.findMany({ ...query, ...list, where }),
    }),
  }),
});

builder.queryFields((t) => ({
  movie: t.prismaField({
    type: Movie,
    nullable: true,
    args: { slug: t.arg.string({ required: true }) },
    resolve: (query, _parent, { slug }, { database }) =>
      database.catalogItem.findFirst({
        ...query,
        where: { ...publishedMovies, slug },
      }),
  }),
  movies: t.field({
    type: MoviePage,
    args: {
      filter: t.arg({ type: MovieFilter }),
      sort: t.arg({ type: MovieSort }),
      limit: t.arg.int({ required: true, defaultValue: 24 }),
      offset: t.arg.int({ required: true, defaultValue: 0 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: (_parent, { filter, sort, limit, offset }, context) => {
      if (limit < 1 || limit > LARGEST_PAGE)
        throw badInput(`limit must be from 1 to ${LARGEST_PAGE}.`);
      if (offset < 0 || offset > LAST_OFFSET)
        throw badInput(`offset must be from 0 to ${LAST_OFFSET}.`);
      const sorts = sortsFor(context.showCriticScores);
      const picked = sort ?? sorts[0] ?? 'NEWEST';
      if (!sorts.includes(picked))
        throw badInput('This sort is not available.');
      return {
        where: toWhere(filter ?? {}),
        list: { orderBy: orderBy(picked), skip: offset, take: limit },
      };
    },
  }),
  featuredMovies: t.prismaField({
    type: [Movie],
    description: 'The movies that open the home page, in order.',
    resolve: (query, _parent, _args, { database }) =>
      database.catalogItem.findMany({
        ...query,
        where: { ...publishedMovies, movie: { feature: { isNot: null } } },
        orderBy: { movie: { feature: { position: 'asc' } } },
        take: 10,
      }),
  }),
}));

builder.prismaObjectField(Movie, 'feature', (t) =>
  t.prismaField({
    type: 'Feature',
    nullable: true,
    select: { id: true },
    resolve: (query, { id }, _args, { database }) =>
      database.feature.findUnique({ ...query, where: { movieId: id } }),
  }),
);

builder.prismaObjectField(Movie, 'offers', (t) =>
  t.prismaField({
    type: ['Offer'],
    select: { id: true },
    resolve: (query, { id }, _args, { database }) =>
      database.offer.findMany({
        ...query,
        where: { movieId: id },
        orderBy: [
          { countryCode: 'asc' },
          { access: 'asc' },
          { service: { name: 'asc' } },
        ],
      }),
  }),
);

function toWhere(filter: Filter): Prisma.CatalogItemWhereInput {
  const { genre, decade, service, access, search } = filter;
  const { country, minMinutes, maxMinutes, hasTrailer } = filter;
  const where: Prisma.CatalogItemWhereInput = { ...publishedMovies };
  if (genre) where.genre = { slug: genre };
  const hasLength = minMinutes != null || maxMinutes != null;
  where.movie = {
    ...(service || access
      ? {
          offers: {
            some: {
              ...(service ? { service: { slug: service } } : {}),
              ...(access ? { access } : {}),
            },
          },
        }
      : {}),
    ...(country ? { countries: { has: country } } : {}),
    ...(hasLength
      ? { minutes: { gte: minMinutes ?? 0, lte: maxMinutes ?? LONGEST_MOVIE } }
      : {}),
    ...(hasTrailer == null
      ? {}
      : { trailerId: hasTrailer ? { not: null } : null }),
  };
  if (decade) {
    const years = yearsOfDecade(decade);
    if (!years) throw badInput('decade must look like 1950s.');
    where.year = years;
  }
  if (search) where.AND = findWords(search);
  return where;
}
