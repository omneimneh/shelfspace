import type { MovieFilters } from '../catalog/catalog.server.ts';
import { readPage } from '../catalog/pages.ts';
import { accesses, lengths } from './extra-filters.ts';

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
  const pick = <Option extends Choice>(
    name: string,
    options: readonly Option[],
  ) => ({
    options,
    picked: options.find(({ slug }) => slug === query.get(name)),
  });
  const sort =
    filters.sorts.find((name) => name.toLowerCase() === query.get('sort')) ??
    filters.sorts[0] ??
    'NEWEST';
  return {
    genre: pick('genre', filters.genres),
    decade: pick('decade', filters.decades),
    service: pick('service', filters.services),
    country: pick('country', filters.countries),
    length: pick('length', lengths),
    access: pick('access', accesses),
    hasTrailer: query.get('trailer') === 'yes',
    words: (query.get('q') ?? '').trim().slice(0, LONGEST_SEARCH),
    sort,
    sorts: filters.sorts.map((name) => ({
      value: name.toLowerCase(),
      text: sortNames[name],
    })),
    page: readPage(query),
  };
}

export type Selection = ReturnType<typeof readSelection>;
