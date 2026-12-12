import type { Prisma } from '../../database/generated/client.ts';
import { builder } from '../../graphql/builder.ts';

const orders = {
  CRITICS: { movie: { rottenTomatoes: { sort: 'desc', nulls: 'last' } } },
  NEWEST: { year: 'desc' },
  OLDEST: { year: 'asc' },
  TITLE: { title: 'asc' },
} satisfies Record<string, Prisma.CatalogItemOrderByWithRelationInput>;

export type SortName = keyof typeof orders;

export const MovieSort = builder.enumType('MovieSort', {
  values: Object.keys(orders) as SortName[],
});

/** Sorting by a hidden score would reveal it. */
export function sortsFor(showCriticScores: boolean): SortName[] {
  const open: SortName[] = ['NEWEST', 'OLDEST', 'TITLE'];
  return showCriticScores ? ['CRITICS', ...open] : open;
}

/** Ends with the slug, so pages never repeat or skip a movie. */
export function orderBy(sort: SortName) {
  return [orders[sort], { slug: 'asc' as const }];
}
