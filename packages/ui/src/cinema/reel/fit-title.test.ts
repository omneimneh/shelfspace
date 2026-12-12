import { expect, test } from 'vitest';
import { fitTitle } from './fit-title.ts';

test('short titles get the widest letters', () => {
  expect(fitTitle('Gilda')).toEqual({ stretch: 150, size: 13.5 });
});

test('longer titles get narrow letters before they shrink', () => {
  const short = fitTitle('Casablanca');
  const medium = fitTitle('North by Northwest');
  const long = fitTitle('The Treasure of the Sierra Madre');
  expect(medium.stretch).toBeLessThan(short.stretch);
  expect(medium.size).toBeCloseTo(short.size, 1);
  expect(long.stretch).toBe(50);
  expect(long.size).toBeLessThan(medium.size);
});

test('a very long title stays readable', () => {
  expect(fitTitle('Dr. Strangelove '.repeat(5)).size).toBe(6.8);
});
