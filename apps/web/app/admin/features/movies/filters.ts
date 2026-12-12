/** Every choice of the admin list. The first one is the default. */
export const missing = [
  { value: 'nothing', text: 'Anything', fact: null },
  { value: 'synopsis', text: 'Synopsis', fact: 'SYNOPSIS' },
  { value: 'poster', text: 'Poster', fact: 'POSTER' },
  { value: 'trailer', text: 'Trailer', fact: 'TRAILER' },
  { value: 'length', text: 'Length', fact: 'LENGTH' },
  { value: 'imdb', text: 'IMDb link', fact: 'IMDB_LINK' },
] as const;

export const sorts = [
  { value: 'changed', text: 'Last changed', sort: 'CHANGED' },
  { value: 'added', text: 'Last added', sort: 'ADDED' },
  { value: 'title', text: 'Title', sort: 'TITLE' },
  { value: 'newest', text: 'Newest movie', sort: 'NEWEST' },
  { value: 'oldest', text: 'Oldest movie', sort: 'OLDEST' },
] as const;

const FIRST_DECADE = 1880;

/** Every decade of film, newest first. */
export const listDecades = (now = new Date()) =>
  Array.from(
    { length: Math.floor((now.getUTCFullYear() - FIRST_DECADE) / 10) + 1 },
    (_, index) => `${FIRST_DECADE + index * 10}s`,
  ).reverse();

const LONGEST_GENRE = 60;

/** Reads the address, and ignores choices that do not exist. */
export function readFilters(query: URLSearchParams) {
  return {
    // The API knows the genres. An unknown one finds nothing.
    genre: query.get('genre')?.slice(0, LONGEST_GENRE) || null,
    decade: listDecades().find((name) => name === query.get('decade')) ?? null,
    missing:
      missing.find(({ value }) => value === query.get('missing')) ?? missing[0],
    sort: sorts.find(({ value }) => value === query.get('sort')) ?? sorts[0],
  };
}
