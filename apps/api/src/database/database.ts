import { readFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client.ts';
import { isSupabase, supabaseCertificate } from './supabase.ts';

export type Database = PrismaClient;

/** Small plans share 15 connections, and a release runs two APIs for a moment. */
const MOST_CONNECTIONS = 5;

export function connectDatabase(
  url: string,
  maxConnections = MOST_CONNECTIONS,
): Database {
  const adapter = new PrismaPg({
    connectionString: url,
    max: maxConnections,
    ...(isSupabase(url)
      ? { ssl: { ca: readFileSync(supabaseCertificate, 'utf8') } }
      : {}),
  });
  return new PrismaClient({ adapter });
}
