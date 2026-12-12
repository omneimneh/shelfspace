import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import {
  FEATURED_MOVIES,
  readSeed,
  seedMovies,
} from '../../prisma/seed/seed-movies.ts';
import { connectDatabase } from '../database/database.ts';
import { limitEmails } from '../email/limit-emails.ts';
import { type Email, inBackground } from '../email/send-email.ts';
import { createAuth } from '../features/accounts/auth.ts';
import { createTestOpenData } from './open-data.ts';
import { createMemoryStore } from './memory-store.ts';
import { createGraphQLServer } from '../graphql/server.ts';

const migrations = new URL('../../prisma/migrations/', import.meta.url);

/** The daily limit of the whole site in tests. */
export const EMAILS_PER_DAY = 30;

/** The address of the site in tests. */
export const SITE = 'http://site.test';

type Settings = { showCriticScores?: boolean; cookie?: string };

type Result = {
  // Tests read any shape, and their assertions check it.
  data?: Record<string, unknown>;
  errors?: { message: string; extensions?: { code?: string } }[];
};

/** Runs the whole API on a real Postgres inside this process, without Docker. */
export async function startTestApi(siteUrl = SITE) {
  const postgres = await PGlite.create({ extensions: { pg_trgm } });
  const folders = (await readdir(migrations, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)
    .sort();
  for (const folder of folders) {
    const file = new URL(`${folder}/migration.sql`, migrations);
    await postgres.exec(await readFile(file, 'utf8'));
  }

  const socket = new PGLiteSocketServer({
    db: postgres,
    host: '127.0.0.1',
    port: 0,
  });
  await socket.start();
  // PGlite has one session, so a second connection would only wait.
  const database = connectDatabase(
    `postgresql://postgres@${socket.getServerConn()}/postgres?sslmode=disable`,
    1,
  );
  await seedMovies(database, await readSeed(FEATURED_MOVIES));

  const emails: Email[] = [];
  const secret = 'only-for-tests-and-not-a-secret-at-all';
  const deliver = limitEmails({
    database,
    secret,
    sitePerDay: EMAILS_PER_DAY,
    deliver: async (email) => {
      emails.push(email);
    },
  });
  let mail = Promise.resolve();
  const auth = createAuth({
    database,
    sendEmail: inBackground((email) => {
      mail = mail.then(() => deliver(email));
      return mail;
    }),
    secret,
    siteUrl,
  });
  const images = createMemoryStore();
  function createServer(showCriticScores = false) {
    return createGraphQLServer({
      database,
      auth,
      images,
      openData: createTestOpenData(),
      showCriticScores,
      isProduction: true,
      log: false,
    });
  }

  /** Waits for the emails too, which the real server does not. */
  async function post(
    path: string,
    body: object,
    headers: Record<string, string> = {},
    server = createServer(),
  ) {
    const text = JSON.stringify(body);
    const response = await server.fetch(`http://api.test${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': String(Buffer.byteLength(text)),
        ...headers,
      },
      body: text,
    });
    await mail;
    return response;
  }

  function request(body: object, { showCriticScores, cookie }: Settings = {}) {
    return post(
      '/graphql',
      body,
      cookie ? { cookie } : {},
      createServer(showCriticScores),
    );
  }

  return {
    siteUrl,
    server: createServer(),
    database,
    auth,
    images,
    emails,
    post,
    get: (path: string, headers: Record<string, string> = {}) =>
      createServer().fetch(`http://api.test${path}`, { headers }),
    upload: (bytes: Uint8Array<ArrayBuffer>, cookie = '') =>
      createServer().fetch('http://api.test/images', {
        method: 'POST',
        headers: { cookie, 'content-length': String(bytes.length) },
        body: bytes,
      }),
    request,
    async query(query: string, settings?: Settings): Promise<Result> {
      const response = await request({ query }, settings);
      return response.json();
    },
    async stop() {
      await database.$disconnect();
      await socket.stop();
      await postgres.close();
    },
  };
}

export type TestApi = Awaited<ReturnType<typeof startTestApi>>;
