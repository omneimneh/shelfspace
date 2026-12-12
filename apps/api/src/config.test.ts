import { expect, test } from 'vitest';
import { readConfig } from './config.ts';

const DATABASE_URL = 'postgresql://localhost/test';

test('critic scores are off unless the setting is exactly true', () => {
  expect(readConfig({ DATABASE_URL }).showCriticScores).toBe(false);
  expect(
    readConfig({ DATABASE_URL, SHOW_CRITIC_SCORES: '1' }).showCriticScores,
  ).toBe(false);
});

test('refuses to start without a database or with a wrong port', () => {
  expect(() => readConfig({})).toThrow('DATABASE_URL');
  expect(() => readConfig({ DATABASE_URL, PORT: 'abc' })).toThrow('PORT');
});
