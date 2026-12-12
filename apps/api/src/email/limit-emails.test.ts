import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
  vi,
} from 'vitest';
import { startTestApi, type TestApi } from '../testing/test-api.ts';
import { limitEmails } from './limit-emails.ts';

const START = new Date('2026-12-12T10:00:00Z');
const HOUR = 60 * 60 * 1000;

let api: TestApi;
let sent: string[];
beforeAll(async () => {
  api = await startTestApi();
});
afterAll(() => api.stop());

beforeEach(async () => {
  sent = [];
  vi.useFakeTimers({ now: START, toFake: ['Date'] });
  await api.database.emailCount.deleteMany();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Each one is like the API after a restart. */
const start = (sitePerDay = 1000) =>
  limitEmails({
    database: api.database,
    secret: 'test',
    sitePerDay,
    deliver: async ({ to }) => {
      sent.push(to);
    },
  });

const emailTo = (to: string) => ({ to, subject: '', html: '', text: '' });

test('each person gets 3 emails in an hour and 10 in a day', async () => {
  for (let hour = 0; hour < 5; hour++) {
    for (let count = 0; count < 5; count++)
      await start()(emailTo('ada@example.com'));
    expect(sent).toHaveLength(Math.min((hour + 1) * 3, 10));
    vi.setSystemTime(Date.now() + HOUR);
  }
  vi.setSystemTime(START.getTime() + 24 * HOUR);
  await start()(emailTo('ada@example.com'));
  expect(sent).toHaveLength(11);
});

test('other spellings of an address count as the same person', async () => {
  for (const to of [
    'ada+1@example.com',
    'ADA@example.com',
    'ada+x@example.com',
  ])
    await start()(emailTo(to));
  await start()(emailTo('ada@example.com'));
  expect(sent).toHaveLength(3);
  await start()(emailTo('mia@example.com'));
  expect(sent).toHaveLength(4);
});

test('emails at the same time cannot pass a limit together', async () => {
  const deliver = start();
  await Promise.all(
    Array.from({ length: 12 }, () => deliver(emailTo('ada@example.com'))),
  );
  expect(sent).toHaveLength(3);
});

test('the whole site stops for the day, and the log names nobody', async () => {
  const log = vi.spyOn(console, 'warn').mockReturnValue();
  for (let count = 0; count < 8; count++)
    await start(5)(emailTo(`person${count}@example.com`));
  expect(sent).toHaveLength(5);
  expect(log).toHaveBeenCalledExactlyOnceWith(
    'The site sent its 5 emails for today.',
  );

  vi.setSystemTime('2026-12-13T00:00:00Z');
  // The emails that never left did not count against this person.
  for (let count = 0; count < 4; count++)
    await start(5)(emailTo('person7@example.com'));
  expect(sent).toHaveLength(8);
});

test('stores no address, and forgets old counts', async () => {
  await start()(emailTo('ada@example.com'));
  const rows = await api.database.emailCount.findMany();
  expect(rows).toHaveLength(3);
  expect(JSON.stringify(rows)).not.toContain('ada');

  vi.setSystemTime(START.getTime() + 25 * HOUR);
  await start()(emailTo('mia@example.com'));
  expect(await api.database.emailCount.count()).toBe(3);
});
