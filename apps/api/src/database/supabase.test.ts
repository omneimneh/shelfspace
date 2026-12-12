import { expect, test } from 'vitest';
import { isSupabase, toMigrationUrl } from './supabase.ts';

const pooler = 'postgresql://a:b@aws-0-x.pooler.supabase.com';

test('knows a Supabase database by its host only', () => {
  expect(isSupabase(`${pooler}:5432/postgres`)).toBe(true);
  expect(isSupabase('postgresql://supabase.com:b@localhost:5432/x')).toBe(
    false,
  );
  expect(isSupabase('postgresql://a:b@x.supabase.com.evil.test/x')).toBe(false);
  expect(isSupabase('')).toBe(false);
});

test('refuses the pooler that cannot run migrations', () => {
  expect(() => isSupabase(`${pooler}:6543/postgres?pgbouncer=true`)).toThrow(
    'port 5432',
  );
});

test('migrations check the certificate of Supabase', () => {
  const url = new URL(toMigrationUrl(`${pooler}:5432/postgres`));
  expect(url.searchParams.get('sslaccept')).toBe('strict');
  expect(url.searchParams.get('sslcert')).toMatch(/supabase\.crt$/);
  const local = 'postgresql://a:b@localhost:5432/x';
  expect(toMigrationUrl(local)).toBe(local);
});
