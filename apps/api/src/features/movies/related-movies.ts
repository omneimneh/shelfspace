import type { Prisma } from '../../database/generated/client.ts';
import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { decadeOf, yearsOfDecade } from './decades.ts';
import { Movie } from './movie-type.ts';

const LARGEST_GROUP = 12;

const reasons = ['DIRECTOR', 'ACTOR', 'GENRE', 'DECADE'] as const;
const RelationReason = builder.enumType('RelationReason', { values: reasons });

type Group = {
  reason: (typeof reasons)[number];
  name: string;
  where: Prisma.CatalogItemWhereInput;
};

const RelatedMovies = builder.objectRef<Group>('RelatedMovies');
RelatedMovies.implement({
  description: 'Movies that share something, such as the same director.',
  fields: (t) => ({
    reason: t.expose('reason', { type: RelationReason }),
    name: t.exposeString('name', {
      description: 'The person, genre, or decade they share.',
    }),
    movies: t.prismaField({
      type: [Movie],
      resolve: (query, { where }, _args, { database }) =>
        database.catalogItem.findMany({
          ...query,
          where,
          orderBy: [{ year: 'desc' }, { slug: 'asc' }],
          take: LARGEST_GROUP,
        }),
    }),
  }),
});

builder.prismaObjectField(Movie, 'related', (t) =>
  t.field({
    type: [RelatedMovies],
    description: 'The closest reasons come first. No group is empty.',
    select: {
      id: true,
      year: true,
      genre: { select: { id: true, name: true } },
      credits: {
        select: {
          job: true,
          role: true,
          personId: true,
          person: { select: { name: true } },
        },
        orderBy: { position: 'asc' },
      },
    },
    resolve: async ({ id, year, genre, credits }, _args, { database }) => {
      const others = { ...publishedMovies, id: { not: id } };
      const people = (job: 'DIRECTOR' | 'ACTOR'): Group[] =>
        credits
          .filter((credit) => credit.job === job)
          .map(({ personId, person }) => ({
            reason: job,
            name: person.name,
            where: { ...others, credits: { some: { personId, job } } },
          }));
      const decade = decadeOf(year);
      const groups: Group[] = [
        ...people('DIRECTOR'),
        ...people('ACTOR'),
        {
          reason: 'GENRE',
          name: genre.name,
          where: { ...others, genreId: genre.id },
        },
        {
          reason: 'DECADE',
          name: decade,
          where: { ...others, year: yearsOfDecade(decade) ?? year },
        },
      ];
      const sizes = await Promise.all(
        groups.map(({ where }) => database.catalogItem.count({ where })),
      );
      return groups.filter((_group, index) => sizes[index]);
    },
  }),
);
