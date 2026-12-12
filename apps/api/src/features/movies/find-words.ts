import type { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { toWords } from '../catalog/search-text.ts';

const LONGEST_SEARCH = 100;

/** Splits a search. The words hold only letters and numbers, so LIKE is safe. */
export function readWords(search: string) {
  if (search.length > LONGEST_SEARCH)
    throw badInput(`search can have up to ${LONGEST_SEARCH} characters.`);
  return toWords(search);
}

/** Finds items with every word in the title, a director, or the cast. */
export function findWords(search: string): Prisma.CatalogItemWhereInput[] {
  const words = readWords(search);
  // Punctuation alone matches nothing, instead of everything.
  return words.length
    ? words.map((word) => ({ searchText: { contains: word } }))
    : [{ id: { in: [] } }];
}
