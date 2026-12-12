import type { MovieFilters } from '../catalog/catalog.server.ts';

const PAGE_SIZE = 24;
const LAST_PAGE = 40;
const LONGEST_SEARCH = 100;

export type Choice = { slug: string; name: string };

const sortNames = {
  CRITICS: 'Critic score',
  NEWEST: 'Newest',
  OLDEST: 'Oldest',
  TITLE: 'Title',
};

/** Reads the address, and ignores choices that the catalog does not know. */
export function readSelection(query: URLSearchParams, filters: MovieFilters) {
  const pick = (name: 'genre' | 'decade' | 'service', options: Choice[]) => ({
    options,
    picked: options.find(({ slug }) => slug === query.get(name)),
  });
  const sort =
    filters.sorts.find((name) => name.toLowerCase() === query.get('sort')) ??
    filters.sorts[0] ??
    'NEWEST';
  const page = Math.trunc(Number(query.get('page'))) || 1;
  return {
    genre: pick('genre', filters.genres),
    decade: pick('decade', filters.decades),
    service: pick('service', filters.services),
    words: (query.get('q') ?? '').trim().slice(0, LONGEST_SEARCH),
    sort,
    sorts: filters.sorts.map((name) => ({
      value: name.toLowerCase(),
      text: sortNames[name],
    })),
    page: Math.min(Math.max(page, 1), LAST_PAGE),
  };
}

export type Selection = ReturnType<typeof readSelection>;

/** A page holds itself and all earlier ones, in steps that the API allows. */
export function offsetsUpTo(page: number) {
  return Array.from({ length: page }, (_, index) => ({
    offset: index * PAGE_SIZE,
    limit: PAGE_SIZE,
  }));
}
