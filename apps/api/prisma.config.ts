import { defineConfig } from 'prisma/config';
import { toMigrationUrl } from './src/database/supabase.ts';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Commands that only read the schema work without a database.
  datasource: { url: toMigrationUrl(process.env.DATABASE_URL ?? '') },
});
