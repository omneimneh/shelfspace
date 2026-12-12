import { afterAll, beforeAll, expect, test } from 'vitest';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';
import { forgetVisitors } from './forget-visitors.ts';

let api: TestApi;
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

test('deletes the IP addresses of yesterday, and keeps those of today', async () => {
  const now = Date.now();
  const hoursAgo = (hours: number) => BigInt(now - hours * 60 * 60 * 1000);
  await api.database.rateLimit.deleteMany();
  await api.database.rateLimit.createMany({
    data: [
      { key: '192.0.2.1/sign-in/email', count: 1, lastRequest: hoursAgo(25) },
      { key: '192.0.2.2/sign-in/email', count: 1, lastRequest: hoursAgo(1) },
    ],
  });
  await forgetVisitors(api.database, now);
  const left = await api.database.rateLimit.findMany({ select: { key: true } });
  expect(left).toEqual([{ key: '192.0.2.2/sign-in/email' }]);
});
