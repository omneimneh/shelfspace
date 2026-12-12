import type { Prisma } from '../../database/generated/client.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { toWords } from '../catalog/search-text.ts';

const LONGEST_SEARCH = 100;

/** Finds items with every word in the title, a director, or the cast. */
export function findWords(search: string): Prisma.CatalogItemWhereInput[] {
  if (search.length > LONGEST_SEARCH)
    throw badInput(`search can have up to ${LONGEST_SEARCH} characters.`);
  const words = toWords(search);
  // Punctuation alone matches nothing, instead of everything.
  return words.length
    ? words.map((word) => ({ searchText: { contains: word } }))
    : [{ id: { in: [] } }];
}
