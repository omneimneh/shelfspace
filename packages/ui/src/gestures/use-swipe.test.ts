import { expect, test } from 'vitest';
import { swipeDirection } from './use-swipe.ts';

test.each([
  ['a swipe to the left goes to the next item', -120, 10, 1],
  ['a swipe to the right goes back', 120, -10, -1],
  ['a tap does nothing', -8, 2, 0],
  ['a vertical scroll does nothing', -70, 200, 0],
])('%s', (_name, dx, dy, direction) => {
  expect(swipeDirection(dx, dy)).toBe(direction);
});
