import { badInput } from '../../graphql/bad-input.ts';

const LARGEST_PAGE = 100;
const LAST_OFFSET = 10_000;

/** Refuses pages that would be slow, for every kind of list. */
export function toPage({ limit, offset }: { limit: number; offset: number }) {
  if (limit < 1 || limit > LARGEST_PAGE)
    throw badInput(`limit must be from 1 to ${LARGEST_PAGE}.`);
  if (offset < 0 || offset > LAST_OFFSET)
    throw badInput(`offset must be from 0 to ${LAST_OFFSET}.`);
  return { skip: offset, take: limit };
}
