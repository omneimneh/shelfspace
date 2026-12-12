import type { Movie } from './movie.ts';

export type MovieGroup = { name: string; movies: Movie[] };

/** Groups smaller than this look like a mistake on a shelf. */
const SMALLEST_GROUP = 2;

export function decadeOf(year: number) {
  return `${Math.floor(year / 10) * 10}s`;
}

export function groupMovies(
  movies: Movie[],
  nameOf: (movie: Movie) => string,
): MovieGroup[] {
  return Object.entries(Object.groupBy(movies, nameOf))
    .map(([name, group = []]) => ({ name, movies: group }))
    .filter((group) => group.movies.length >= SMALLEST_GROUP)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function largestGroup(groups: MovieGroup[]) {
  return groups.toSorted((a, b) => b.movies.length - a.movies.length)[0];
}

export type YearRange = [first: number, last: number];

export function yearsAgo([first, last]: YearRange, thisYear: number) {
  const newest = thisYear - last;
  const oldest = thisYear - first;
  if (oldest === 0) return 'this year';
  if (newest === 0) return `up to ${countYears(oldest)} ago`;
  if (newest === oldest) return `${countYears(oldest)} ago`;
  return `${newest} to ${oldest} years ago`;
}

function countYears(count: number) {
  return count === 1 ? '1 year' : `${count} years`;
}

/** Movies from the first to the last year, oldest first. */
export function moviesBetween(movies: Movie[], [first, last]: YearRange) {
  return movies
    .filter(({ year }) => year >= first && year <= last)
    .sort((a, b) => a.year - b.year);
}

/** The stretch of years with the most movies. The earliest one wins a tie. */
export function busiestYears(
  movies: Movie[],
  length: number,
  thisYear: number,
): YearRange {
  const ranges = movies.map(({ year }): YearRange => {
    const last = Math.min(year + length - 1, thisYear);
    return [last - length + 1, last];
  });
  const count = (range: YearRange) => moviesBetween(movies, range).length;
  return (
    ranges.toSorted((a, b) => count(b) - count(a) || a[0] - b[0])[0] ?? [
      thisYear - length + 1,
      thisYear,
    ]
  );
}
