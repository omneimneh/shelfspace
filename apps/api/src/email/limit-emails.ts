import { createHmac } from 'node:crypto';
import type { Database } from '../database/database.ts';
import type { DeliverEmail } from './send-email.ts';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const EACH_HOUR = 3;
const EACH_DAY = 10;

type Limits = {
  database: Database;
  /** Keys the hash of each address. */
  secret: string;
  /** For the whole site. Keep it below what the email service allows. */
  sitePerDay: number;
  deliver: DeliverEmail;
};

/**
 * Drops emails above the limits, so nobody can flood a stranger through us.
 * Every email must pass through here.
 */
export function limitEmails({
  database,
  secret,
  sitePerDay,
  deliver,
}: Limits): DeliverEmail {
  return async (email) => {
    const now = new Date();
    const person = hashAddress(email.to, secret);
    const after = (time: number) => new Date(now.getTime() + time);
    const limits: Limit[] = [
      { key: `hour:${person}`, most: EACH_HOUR, endsAt: after(HOUR) },
      { key: `day:${person}`, most: EACH_DAY, endsAt: after(DAY) },
      // Last, because all emails share this row and wait for it.
      { key: 'site', most: sitePerDay, endsAt: nextMidnight(now) },
    ];
    const siteCount = await countEmail(database, limits, now);
    if (siteCount === null) return;
    if (siteCount === sitePerDay)
      console.warn(`The site sent its ${sitePerDay} emails for today.`);
    await deliver(email);
    await database.emailCount.deleteMany({ where: { endsAt: { lte: now } } });
  };
}

type Limit = { key: string; most: number; endsAt: Date };

class LimitReached extends Error {}

/** Counts an email on every limit, or on none. Returns null above a limit. */
async function countEmail(database: Database, limits: Limit[], now: Date) {
  try {
    return await database.$transaction(async (transaction) => {
      let count = 0;
      for (const { key, most, endsAt } of limits) {
        // One statement, so two emails at the same time cannot both be the last.
        const [row] = await transaction.$queryRaw<{ count: number }[]>`
          INSERT INTO "EmailCount" AS old ("key", "count", "endsAt")
          VALUES (${key}, 1, ${endsAt})
          ON CONFLICT ("key") DO UPDATE SET
            "count" = CASE WHEN old."endsAt" <= ${now} THEN 1 ELSE old."count" + 1 END,
            "endsAt" = CASE WHEN old."endsAt" <= ${now} THEN ${endsAt} ELSE old."endsAt" END
          WHERE old."endsAt" <= ${now} OR old."count" < ${most}
          RETURNING "count"`;
        if (!row) throw new LimitReached();
        count = row.count;
      }
      return count;
    });
  } catch (error) {
    if (error instanceof LimitReached) return null;
    throw error;
  }
}

/** `ada+1@example.com` reaches the same person as `ada@example.com`. */
function hashAddress(address: string, secret: string) {
  const person = address.toLowerCase().replace(/\+[^@]*@/, '@');
  return createHmac('sha256', secret)
    .update(`email-limit:${person}`)
    .digest('base64url');
}

function nextMidnight(now: Date) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
  );
}
