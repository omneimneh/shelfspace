import { toSlug } from '../../paths.ts';
import { getDetails } from '../catalog/catalog.server.ts';
import { decadeOf } from '../catalog/groups.ts';
import type { Movie } from '../catalog/movie.ts';

const PAGE_SIZE = 24;
const LONGEST_SEARCH = 100;

const sorts = {
  critics: {
    text: 'Critic score',
    compare: (a: Movie, b: Movie) =>
      (b.scores?.rottenTomatoes ?? -1) - (a.scores?.rottenTomatoes ?? -1),
  },
  newest: { text: 'Newest', compare: (a: Movie, b: Movie) => b.year - a.year },
  oldest: { text: 'Oldest', compare: (a: Movie, b: Movie) => a.year - b.year },
  title: {
    text: 'Title',
    compare: (a: Movie, b: Movie) => a.title.localeCompare(b.title, 'en'),
  },
};
type SortName = keyof typeof sorts;

const filters = {
  genre: (movie: Movie) => [movie.genre],
  decade: (movie: Movie) => [decadeOf(movie.year)],
  service: (movie: Movie) => movie.services,
};

/** Reads the address, and ignores filters that the catalog does not know. */
export function browseMovies(
  movies: Movie[],
  query: URLSearchParams,
  showScores: boolean,
) {
  const readFilter = (name: keyof typeof filters) => {
    const options = [...new Set(movies.flatMap(filters[name]))].sort();
    const value = query.get(name);
    return { options, picked: options.find((name) => toSlug(name) === value) };
  };
  const genre = readFilter('genre');
  const decade = readFilter('decade');
  const service = readFilter('service');
  const words = (query.get('q') ?? '').trim().slice(0, LONGEST_SEARCH);

  const sortNames: SortName[] = showScores
    ? ['critics', 'newest', 'oldest', 'title']
    : ['newest', 'oldest', 'title'];
  const sort =
    sortNames.find((name) => name === query.get('sort')) ??
    (showScores ? 'critics' : 'newest');

  const found = movies
    .filter(
      (movie) =>
        (!genre.picked || filters.genre(movie).includes(genre.picked)) &&
        (!decade.picked || filters.decade(movie).includes(decade.picked)) &&
        (!service.picked || filters.service(movie).includes(service.picked)) &&
        matchesWords(movie, words),
    )
    .sort(sorts[sort].compare);

  const page = Math.max(1, Math.trunc(Number(query.get('page'))) || 1);
  const shown = found.slice(0, page * PAGE_SIZE);

  return {
    movies: shown,
    count: found.length,
    nextPage: shown.length < found.length ? page + 1 : null,
    words,
    sort,
    sorts: sortNames.map((name) => ({ value: name, text: sorts[name].text })),
    genre,
    decade,
    service,
  };
}

export type BrowseResult = ReturnType<typeof browseMovies>;

/** Every word must appear in the title, the director, or the cast. */
function matchesWords(movie: Movie, words: string) {
  if (!words) return true;
  const cast = getDetails(movie.slug).cast.map(({ name }) => name);
  const text = toSlug([movie.title, movie.director, ...cast].join(' '));
  const parts = toSlug(words).split('-').filter(Boolean);
  return parts.length > 0 && parts.every((part) => text.includes(part));
}
