import { expect, test } from 'vitest';
import { wrap } from './dust.ts';

test('keeps a visible mote where it is', () => {
  expect(wrap(50, 100)).toBe(50);
});

test('brings a mote back from the other side', () => {
  expect(wrap(-21, 100)).toBe(110);
  expect(wrap(121, 100)).toBe(-10);
});
