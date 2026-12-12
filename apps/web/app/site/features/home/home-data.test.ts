import { expect, test } from 'vitest';
import { getHomeData } from './home-data.server.ts';

test('keeps critic scores on the server when the switch is off', () => {
  const data = JSON.stringify(getHomeData(false));
  expect(data).not.toMatch(/rottenTomatoes|metacritic/);
});

test('includes critic scores when the switch is on', () => {
  expect(JSON.stringify(getHomeData(true))).toContain('rottenTomatoes');
});

test('finds the movie behind every featured frame', () => {
  expect(getHomeData(false).featured).toHaveLength(5);
});
