import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Loads the same copy of graphql in tests as in the packages that use it.
  resolve: { alias: { graphql: import.meta.resolve('graphql') } },
  // Each API test file starts its own small Postgres.
  test: { include: ['{src,prisma}/**/*.test.ts'], hookTimeout: 60_000 },
});
