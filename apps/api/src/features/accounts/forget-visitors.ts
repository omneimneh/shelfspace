import type { Database } from '../../database/database.ts';

const HOUR = 60 * 60 * 1000;
/** Longer than every limit in auth.ts. */
const KEEP_FOR = 24 * HOUR;

/**
 * Deletes old counts of account requests, because they hold IP addresses.
 * Better Auth only replaces a count when the same visitor returns.
 */
export async function forgetVisitors(database: Database, now = Date.now()) {
  await database.rateLimit.deleteMany({
    where: { lastRequest: { lt: BigInt(now - KEEP_FOR) } },
  });
}

/** Deletes them now, and then every hour. Returns a function that stops it. */
export function keepForgettingVisitors(database: Database) {
  const run = () =>
    forgetVisitors(database).catch((error) =>
      console.error('Old visitor counts stay stored.', error),
    );
  void run();
  const timer = setInterval(run, HOUR);
  return () => clearInterval(timer);
}
