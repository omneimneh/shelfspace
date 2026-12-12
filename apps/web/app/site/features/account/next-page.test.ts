import { expect, test } from 'vitest';
import { readNextPage } from './next-page.ts';

test.each(['/lists', '/movies?genre=war#top'])('keeps %s', (next) => {
  expect(readNextPage(next)).toBe(next);
});

test.each([
  null,
  '',
  'lists',
  'https://evil.example',
  '//evil.example',
  '/\\evil.example',
  '/\t/evil.example',
  '/.//evil.example',
  'javascript:alert(1)',
])('replaces %j with the home page', (next) => {
  expect(readNextPage(next)).toBe('/');
});
