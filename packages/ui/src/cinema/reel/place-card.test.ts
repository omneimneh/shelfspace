import { expect, test } from 'vitest';
import { placeCard, wheelDistance } from './place-card.ts';

test('the wheel goes the shortest way around', () => {
  expect(wheelDistance(1, 23, 24)).toBe(2);
  expect(wheelDistance(23, 1, 24)).toBe(-2);
  expect(wheelDistance(3, 51.5, 24)).toBe(-0.5);
});

test('the front card faces the viewer, and its neighbors turn away', () => {
  expect(placeCard(0).transform).toBe(
    'translate3d(-50%, 0, 0px) rotateY(0deg) rotateZ(0deg)',
  );
  expect(placeCard(1).transform).toContain('rotateY(-50deg)');
  expect(placeCard(-1).transform).toContain('rotateY(50deg)');
  expect(placeCard(0).zIndex).toBeGreaterThan(placeCard(1).zIndex);
});

test('hides cards far from the front', () => {
  expect(placeCard(10).visibility).toBe('visible');
  expect(placeCard(-12).visibility).toBe('hidden');
});
