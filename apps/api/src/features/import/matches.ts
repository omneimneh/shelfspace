import type { Prisma } from '../../database/generated/client.ts';
import type { Database } from '../../database/database.ts';
import { toWords } from '../catalog/search-text.ts';

/** The surest kind comes first. */
const matchKinds = ['SAME', 'POSSIBLE', 'OTHER_VERSION'] as const;
export type MatchKind = (typeof matchKinds)[number];

export type Facts = {
  title: string;
  year: number;
  imdbId?: string | null | undefined;
};

const include = {
  movie: { select: { imdbId: true } },
} satisfies Prisma.CatalogItemInclude;
type Item = Prisma.CatalogItemGetPayload<{ include: typeof include }>;
export type Match = { kind: MatchKind; movie: Item };

/** Finds the movie in our catalog that each incoming movie may repeat. */
export async function findMatches(database: Database, incoming: Facts[]) {
  const imdbIds = incoming.flatMap(({ imdbId }) => imdbId ?? []);
  const items = await database.catalogItem.findMany({
    where: {
      kind: 'MOVIE',
      OR: [
        { movie: { imdbId: { in: imdbIds } } },
        // A stored text starts with the title, and people follow it.
        ...incoming.flatMap(({ title }) => {
          const words = toWords(title).join(' ');
          return words
            ? [
                { searchText: words },
                { searchText: { startsWith: `${words} ` } },
              ]
            : [];
        }),
      ],
    },
    include,
  });
  return incoming.map((facts) => pickMatch(facts, items));
}

function pickMatch(facts: Facts, items: Item[]): Match | null {
  const ranks = items.flatMap((movie): Match[] => {
    const kind = compare(facts, movie);
    return kind ? [{ kind, movie }] : [];
  });
  return (
    matchKinds
      .map((kind) => ranks.find((match) => match.kind === kind))
      .find((match) => match !== undefined) ?? null
  );
}

/** A movie can have another first year in another list, so one year may differ. */
function compare({ title, year, imdbId }: Facts, item: Item): MatchKind | null {
  if (imdbId && item.movie?.imdbId === imdbId) return 'SAME';
  if (toWords(title).join(' ') !== toWords(item.title).join(' ')) return null;
  return Math.abs(year - item.year) <= 1 ? 'POSSIBLE' : 'OTHER_VERSION';
}
