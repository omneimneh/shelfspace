import { expect, test } from 'vitest';
import { readConfig } from './config.ts';

const local = {
  DATABASE_URL: 'postgresql://localhost/test',
  AUTH_SECRET: 'x'.repeat(32),
  IMAGE_BUCKET_URL: 'https://s3.example.com/images/',
  IMAGE_BUCKET_KEY_ID: 'id',
  IMAGE_BUCKET_KEY: 'key',
};
const production = {
  ...local,
  NODE_ENV: 'production',
  SITE_URL: 'https://example.com/',
  EMAIL_DELIVERY: 'resend',
  RESEND_API_KEY: 'test',
  EMAIL_FROM: 'Shelfspace <hello@example.com>',
};

test('critic scores are off unless the setting is exactly true', () => {
  expect(readConfig(local).showCriticScores).toBe(false);
  expect(
    readConfig({ ...local, SHOW_CRITIC_SCORES: '1' }).showCriticScores,
  ).toBe(false);
});

test('prints emails locally and sends them in production', () => {
  expect(readConfig(local)).toMatchObject({
    resend: null,
    siteUrl: 'http://localhost:5173',
  });
  expect(readConfig(production)).toMatchObject({
    resend: { apiKey: 'test' },
    siteUrl: 'https://example.com',
  });
});

test.each([
  ['DATABASE_URL', { ...local, DATABASE_URL: '' }],
  ['PORT', { ...local, PORT: 'abc' }],
  ['AUTH_SECRET', { ...local, AUTH_SECRET: 'short' }],
  ['SITE_URL', { ...production, SITE_URL: '' }],
  ['https', { ...production, SITE_URL: 'http://example.com' }],
  ['IMAGE_BUCKET', { ...production, IMAGE_BUCKET_KEY: '' }],
  [
    'IMAGE_BUCKET_URL',
    { ...production, IMAGE_BUCKET_URL: 'http://s3.example.com/images' },
  ],
  ['EMAIL_DELIVERY', { ...production, EMAIL_DELIVERY: 'print' }],
  ['EMAILS_PER_DAY', { ...local, EMAILS_PER_DAY: 'many' }],
  ['EMAILS_PER_DAY', { ...local, EMAILS_PER_DAY: '-1' }],
  ['RESEND_API_KEY', { ...production, RESEND_API_KEY: '' }],
])('refuses to start with a wrong %s', (message, env) => {
  expect(() => readConfig(env)).toThrow(message);
});
