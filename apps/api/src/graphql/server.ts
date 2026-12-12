import { createYoga } from 'graphql-yoga';
import type { Database } from '../database/database.ts';
import type { Auth } from '../features/accounts/auth.ts';
import { authRoutes } from '../features/accounts/auth-routes.ts';
import { findViewer, type Viewer } from '../features/accounts/viewer.ts';
import type { Context } from './builder.ts';
import { limitBody } from './limit-body.ts';
import { schema } from './schema.ts';

const LARGEST_REQUEST = 32_768;

export type ServerSettings = {
  database: Database;
  auth: Auth;
  showCriticScores: boolean;
  isProduction: boolean;
  log?: boolean;
};

export function createGraphQLServer({
  database,
  auth,
  showCriticScores,
  isProduction,
  log = true,
}: ServerSettings) {
  return createYoga({
    schema,
    context: ({ request }): Context => {
      let viewer: Promise<Viewer | null> | undefined;
      return {
        database,
        showCriticScores,
        viewer: () => {
          viewer ??= findViewer(auth, database, request.headers);
          return viewer;
        },
      };
    },
    graphiql: !isProduction,
    // Only our own servers call the API, so no browser origin is allowed.
    cors: false,
    healthCheckEndpoint: '/health',
    landingPage: false,
    logging: log,
    plugins: [limitBody(LARGEST_REQUEST), authRoutes(auth)],
  });
}
