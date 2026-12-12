import { createYoga } from 'graphql-yoga';
import type { Context } from './builder.ts';
import { limitBody } from './limit-body.ts';
import { schema } from './schema.ts';

const LARGEST_REQUEST = 32_768;

export function createGraphQLServer({
  isProduction,
  log = true,
  ...context
}: Context & { isProduction: boolean; log?: boolean }) {
  return createYoga({
    schema,
    context,
    graphiql: !isProduction,
    // Only our own servers call the API, so no browser origin is allowed.
    cors: false,
    healthCheckEndpoint: '/health',
    landingPage: false,
    logging: log,
    plugins: [limitBody(LARGEST_REQUEST)],
  });
}
