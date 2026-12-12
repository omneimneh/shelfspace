import { expect, test } from 'vitest';
import { toWords } from './search-text.ts';
import { toSlug } from './slug.ts';

test('ignores accents, case, and punctuation', () => {
  expect(toWords("Rúnar's  Film-Noir!")).toEqual(['runars', 'film', 'noir']);
  expect(toWords('%_!')).toEqual([]);
});

test('keeps letters from other alphabets', () => {
  expect(toWords('كفرناحوم 2018')).toEqual(['كفرناحوم', '2018']);
});

test('names become addresses', () => {
  expect(toSlug('Science fiction')).toBe('science-fiction');
});
