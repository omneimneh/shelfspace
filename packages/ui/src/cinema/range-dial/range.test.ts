import { expect, test } from 'vitest';
import { type Range, shiftRange, stepForKey } from './range.ts';

const limits: Range = [1920, 2026];

test('moves the whole range and keeps its length', () => {
  expect(shiftRange([1955, 1964], 'both', 10, limits)).toEqual([1965, 1974]);
});

test('stops the whole range at both limits', () => {
  expect(shiftRange([1955, 1964], 'both', 500, limits)).toEqual([2017, 2026]);
  expect(shiftRange([1955, 1964], 'both', -500, limits)).toEqual([1920, 1929]);
});

test('moves one end without passing the other', () => {
  expect(shiftRange([1955, 1964], 'start', 50, limits)).toEqual([1964, 1964]);
  expect(shiftRange([1955, 1964], 'end', -50, limits)).toEqual([1955, 1955]);
});

test('Home and End go all the way', () => {
  const home = stepForKey('Home') ?? 0;
  const end = stepForKey('End') ?? 0;
  expect(shiftRange([1955, 1964], 'both', home, limits)).toEqual([1920, 1929]);
  expect(shiftRange([1955, 1964], 'end', end, limits)).toEqual([1955, 2026]);
});

test('ignores other keys', () => {
  expect(stepForKey('a')).toBeUndefined();
});
