import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { toSearchText } from '../catalog/search-text.ts';
import { findWords } from './find-words.ts';
import { Movie } from './movie-type.ts';

const MOST = 12;

builder.queryField('suggestedMovies', (t) =>
  t.prismaField({
    type: [Movie],
    description:
      'A few matches while someone types. Titles come first, and then people.',
    args: {
      search: t.arg.string({ required: true }),
      limit: t.arg.int({ required: true, defaultValue: 6 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: async (query, _root, { search, limit }, { database }) => {
      if (limit < 1 || limit > MOST)
        throw badInput(`limit must be from 1 to ${MOST}.`);
      const found = await database.catalogItem.findMany({
        where: { ...publishedMovies, AND: findWords(search) },
        select: { id: true, title: true, year: true, searchText: true },
      });
      const typed = toSearchText([search]);
      // The start of the title, of a later word in it, or of a name.
      const rank = (title: string, searchText: string) => {
        const text = toSearchText([title]);
        if (text.startsWith(typed)) return 0;
        if (text.includes(` ${typed}`)) return 1;
        return searchText.includes(` ${typed}`) ? 2 : 3;
      };
      const ids = found
        .map(({ id, title, year, searchText }) => ({
          id,
          year,
          rank: rank(title, searchText),
        }))
        .sort((a, b) => a.rank - b.rank || b.year - a.year)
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
