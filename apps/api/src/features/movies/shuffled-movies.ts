import { createHash } from 'node:crypto';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { Movie } from './movie-type.ts';

const LARGEST_HAND = 50;
const LONGEST_SEED = 40;

builder.queryField('shuffledMovies', (t) =>
  t.prismaField({
    type: [Movie],
    description:
      'Movies in a random order. The same seed always deals the same ones.',
    args: {
      seed: t.arg.string({ required: true }),
      limit: t.arg.int({ required: true, defaultValue: 24 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: async (query, _root, { seed, limit }, { database }) => {
      if (limit < 1 || limit > LARGEST_HAND)
        throw badInput(`limit must be from 1 to ${LARGEST_HAND}.`);
      if (seed.length > LONGEST_SEED)
        throw badInput(`seed can have up to ${LONGEST_SEED} characters.`);
      const all = await database.catalogItem.findMany({
        where: publishedMovies,
        select: { id: true },
      });
      const ids = all
        .map(({ id }) => ({ id, order: shuffleKey(seed, id) }))
        .sort((a, b) => (a.order < b.order ? -1 : 1))
        .slice(0, limit)
        .map(({ id }) => id);
      const movies = await database.catalogItem.findMany({
        ...query,
        where: { id: { in: ids } },
      });
      return movies.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    },
  }),
);

const shuffleKey = (seed: string, id: string) =>
  createHash('sha256').update(`${seed}:${id}`).digest('hex');
