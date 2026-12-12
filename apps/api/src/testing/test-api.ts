import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { seedMovies } from '../../prisma/seed/seed-movies.ts';
import { connectDatabase } from '../database/database.ts';
import { createGraphQLServer } from '../graphql/server.ts';

const migrations = new URL('../../prisma/migrations/', import.meta.url);

type Result = {
  // Tests read any shape, and their assertions check it.
  data?: Record<string, unknown>;
  errors?: { message: string; extensions?: { code?: string } }[];
};

/** Runs the whole API on a real Postgres inside this process, without Docker. */
export async function startTestApi() {
  const postgres = await PGlite.create();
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
  await seedMovies(database);

  function request(
    body: object,
    settings: { showCriticScores?: boolean } = {},
  ) {
    const server = createGraphQLServer({
      database,
      showCriticScores: settings.showCriticScores ?? false,
      isProduction: true,
      log: false,
    });
    const text = JSON.stringify(body);
    return server.fetch('http://api.test/graphql', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': String(Buffer.byteLength(text)),
      },
      body: text,
    });
  }

  return {
    database,
    request,
    async query(
      query: string,
      settings?: { showCriticScores?: boolean },
    ): Promise<Result> {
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
