import { expect, test } from 'vitest';
import {
  busiestYears,
  decadeOf,
  groupMovies,
  moviesBetween,
  yearsAgo,
} from './groups.ts';
import { sampleMovies } from './sample-movies.ts';

test('finds the decade of a year', () => {
  expect(decadeOf(1959)).toBe('1950s');
  expect(decadeOf(2020)).toBe('2020s');
});

test('sorts groups and leaves out the ones that are too small', () => {
  const names = groupMovies(sampleMovies, (movie) => decadeOf(movie.year)).map(
    (group) => group.name,
  );
  expect(names).toEqual([...names].sort());
  // MASH is the only sample from the 1970s.
  expect(names).not.toContain('1970s');
});

test.each([
  [[1955, 1964], '62 to 71 years ago'],
  [[1959, 1959], '67 years ago'],
  [[2025, 2025], '1 year ago'],
  [[2017, 2026], 'up to 9 years ago'],
  [[2026, 2026], 'this year'],
] as const)('says how long ago %j was', ([first, last], text) => {
  expect(yearsAgo([first, last], 2026)).toBe(text);
});

test('finds movies from a range of years, oldest first', () => {
  const years = moviesBetween(sampleMovies, [1955, 1959]).map(
    ({ year }) => year,
  );
  expect(years).toEqual([1955, 1956, 1957, 1958, 1959, 1959, 1959, 1959]);
});

test('finds the years with the most movies', () => {
  expect(busiestYears(sampleMovies, 10, 2026)).toEqual([1955, 1964]);
});

test('keeps the busiest years out of the future', () => {
  const newest = sampleMovies.filter(({ year }) => year === 2024);
  expect(busiestYears(newest, 10, 2026)).toEqual([2017, 2026]);
  expect(busiestYears([], 10, 2026)).toEqual([2017, 2026]);
});
