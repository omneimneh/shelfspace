import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Commands that only read the schema work without a database.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
