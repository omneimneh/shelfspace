import { expect, test } from 'vitest';
import { planGlide, releaseSpeed } from './glide.ts';

const stops = [0, 200, 400, 600, 800, 1000];
const row = { stops, max: 1100 };

test('measures the speed of the last moments only', () => {
  const samples = [
    { x: 0, time: 0 },
    { x: 10, time: 500 },
    { x: 50, time: 520 },
    { x: 90, time: 540 },
  ];
  expect(releaseSpeed(samples, 545)).toBe(2000);
});

test('a hand that rests before letting go does not throw', () => {
  const samples = [
    { x: 0, time: 0 },
    { x: 90, time: 30 },
  ];
  expect(releaseSpeed(samples, 105)).toBe(0);
});

test('a throw ends at an item and starts at the speed of the hand', () => {
  const { target, fade } = planGlide({ ...row, position: 110, speed: 1000 });
  expect(target).toBe(400);
  expect((target - 110) / (fade / 1000)).toBeCloseTo(1000);
});

test('a slow release settles on the closest item', () => {
  expect(planGlide({ ...row, position: 290, speed: 0 }).target).toBe(200);
});

test('a throw past an end keeps its speed, so it can bounce', () => {
  const { target } = planGlide({ ...row, position: 900, speed: 2000 });
  expect(target).toBeGreaterThan(row.max);
});

test('the last items stop at the end of the row', () => {
  expect(planGlide({ ...row, position: 1080, speed: 0 }).target).toBe(1100);
});
