import type { Movie } from './movie.ts';
import { type MoviePage, PAGE_SIZE } from './pages.ts';

/** Movies from pages that are next to each other. */
export type ShownMovies = {
  list: string;
  first: number;
  last: number;
  movies: Movie[];
};

/**
 * Joins a page to its neighbors. Any other page or list starts again.
 * Movies can move between pages, so one that already shows is not added.
 */
export function addPage(
  shown: ShownMovies | null,
  { list, page, lastPage, movies }: MoviePage,
): ShownMovies {
  const fits =
    shown?.list === list && page >= shown.first - 1 && page <= shown.last + 1;
  if (!fits) return { list, first: page, last: page, movies };
  const known = new Set(shown.movies.map(({ slug }) => slug));
  const added = movies.filter(({ slug }) => !known.has(slug));
  const isBefore = page < shown.first;
  return {
    list,
    first: Math.min(shown.first, page),
    // A list can get shorter while it is open.
    last: Math.min(Math.max(shown.last, page), lastPage),
    movies: isBefore
      ? [...added, ...shown.movies]
      : [...shown.movies, ...added],
  };
}

export const removeMovie = (shown: ShownMovies, slug: string): ShownMovies => ({
  ...shown,
  movies: shown.movies.filter((movie) => movie.slug !== slug),
});

/** Such as "Showing movies 289 to 312 of 340". */
export function describeShown(first: number, shown: number, count: number) {
  const before = (first - 1) * PAGE_SIZE;
  const end = Math.min(before + shown, count);
  return before === 0
    ? `Showing ${end} of ${count} movies`
    : `Showing movies ${before + 1} to ${end} of ${count}`;
}
