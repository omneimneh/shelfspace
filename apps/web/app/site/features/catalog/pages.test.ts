import { expect, test } from 'vitest';
import { offsetsUpTo, readPage } from './pages.ts';

test('a page asks for itself and all earlier ones, without gaps', () => {
  expect(offsetsUpTo(1)).toEqual([{ offset: 0, limit: 24 }]);
  expect(offsetsUpTo(4)).toEqual([{ offset: 0, limit: 96 }]);
  expect(offsetsUpTo(6)).toEqual([
    { offset: 0, limit: 96 },
    { offset: 96, limit: 48 },
  ]);
});

test.each([
  ['', 1],
  ['page=3', 3],
  ['page=-2', 1],
  ['page=many', 1],
  ['page=9999', 40],
])('reads page %j as %i', (query, page) => {
  expect(readPage(new URLSearchParams(query))).toBe(page);
});
