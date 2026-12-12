import { expect, test } from 'vitest';
import { makeMovie } from '../../testing/make-movie.ts';
import {
  busiestYears,
  decadeOf,
  groupMovies,
  moviesBetween,
  yearsAgo,
} from './groups.ts';

const fromYears = (...years: number[]) =>
  years.map((year) => makeMovie({ year }));

test('finds the decade of a year', () => {
  expect(decadeOf(1959)).toBe('1950s');
  expect(decadeOf(2020)).toBe('2020s');
});

test('sorts groups and leaves out the ones that are too small', () => {
  const movies = fromYears(1959, 1958, 1931, 1933, 1970);
  const groups = groupMovies(movies, (movie) => decadeOf(movie.year));
  expect(groups.map(({ name }) => name)).toEqual(['1930s', '1950s']);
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
  const movies = fromYears(1960, 1959, 1955, 1954);
  const years = moviesBetween(movies, [1955, 1959]).map(({ year }) => year);
  expect(years).toEqual([1955, 1959]);
});

test('finds the years with the most movies', () => {
  const movies = fromYears(1931, 1955, 1959, 1964, 1990);
  expect(busiestYears(movies, 10, 2026)).toEqual([1955, 1964]);
});

test('keeps the busiest years out of the future', () => {
  expect(busiestYears(fromYears(2024), 10, 2026)).toEqual([2017, 2026]);
  expect(busiestYears([], 10, 2026)).toEqual([2017, 2026]);
});
