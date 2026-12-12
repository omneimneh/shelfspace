import { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { readWords } from './find-words.ts';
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
      const words = readWords(search);
      if (!words.length) return [];
      const typed = words.join(' ');
      // The start of the title, of a later word in it, of a name, or anything.
      // The title comes first in the search text, and is never longer there.
      const found = await database.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "CatalogItem"
        WHERE "kind" = ${publishedMovies.kind}::"ItemKind"
          AND "status" = ${publishedMovies.status}::"PublishStatus"
          AND ${hasWords(words)}
        ORDER BY
          CASE
            WHEN starts_with("searchText", ${typed}) THEN 0
            WHEN strpos(left("searchText", length("title")), ${` ${typed}`}) > 0
              THEN 1
            WHEN strpos("searchText", ${` ${typed}`}) > 0 THEN 2
            ELSE 3
          END,
          "year" DESC, "id"
        LIMIT ${limit}`;
      const ids = found.map(({ id }) => id);
      const movies = await database.catalogItem.findMany({
        ...query,
        where: { id: { in: ids } },
      });
      return movies.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    },
  }),
);

/** One LIKE for each word, because LIKE ALL cannot use the index. */
export const hasWords = (words: string[]) =>
  Prisma.join(
    words.map((word) => Prisma.sql`"searchText" LIKE ${`%${word}%`}`),
    ' AND ',
  );
