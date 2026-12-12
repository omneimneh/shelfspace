import { expect, test } from 'vitest';
import { formatRuntime } from './runtime.ts';

test.each([
  [12, '12 min'],
  [120, '2 h'],
  [136, '2 h 16 min'],
])('formats %i minutes', (minutes, text) => {
  expect(formatRuntime(minutes)).toBe(text);
});
