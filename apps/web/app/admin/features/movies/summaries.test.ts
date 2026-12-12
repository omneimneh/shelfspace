import { expect, test } from 'vitest';
import {
  describeDetails,
  describeLicense,
  describePeople,
} from './summaries.ts';

test('says what a closed section holds', () => {
  expect(
    describePeople({
      directors: ['Stanley Donen'],
      cast: [{ name: 'Cary Grant', role: 'Peter Joshua' }],
    }),
  ).toBe('Stanley Donen, 1 in the cast');
  expect(
    describeDetails({
      minutes: 113,
      countries: ['France'],
      imdbId: null,
      trailerId: 'abc',
    }),
  ).toBe('113 min, France, trailer');
});

test('says that a section is empty', () => {
  expect(describePeople(undefined)).toBe('Empty');
  expect(describeDetails(undefined)).toBe('Empty');
  expect(describeLicense(undefined)).toBe('Empty');
});
