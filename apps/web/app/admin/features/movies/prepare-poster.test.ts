import { expect, test } from 'vitest';
import { mixGlow } from './prepare-poster.ts';

test('takes the light from the vivid part of a gray poster', () => {
  const gray = [90, 90, 90, 255];
  const red = [200, 20, 20, 255];
  const [, r, g] = /#(..)(..)/.exec(mixGlow([...gray, ...gray, ...red])) ?? [];
  expect(r).toBe('e0');
  expect(Number.parseInt(g ?? '', 16)).toBeLessThan(60);
});

test('always gives a color, even for a black poster', () => {
  expect(mixGlow([0, 0, 0, 255])).toMatch(/^#[\da-f]{6}$/);
});
