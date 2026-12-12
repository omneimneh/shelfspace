import { fileURLToPath } from 'node:url';

/** Supabase signs its databases itself, so nothing else trusts them. */
export const supabaseCertificate = fileURLToPath(
  new URL('../../certificates/supabase.crt', import.meta.url),
);

const TRANSACTION_PORT = '6543';

export function isSupabase(url: string) {
  // A missing address has its own error, where it is needed.
  if (!URL.canParse(url)) return false;
  const { hostname, port } = new URL(url);
  if (!/\.supabase\.(com|co)$/.test(hostname)) return false;
  if (port === TRANSACTION_PORT)
    throw new Error('Use the session pooler of Supabase, on port 5432.');
  return true;
}

/**
 * Prisma Migrate has its own names for these settings. It ignores others, and
 * would then connect without a check.
 */
export function toMigrationUrl(address: string) {
  if (!isSupabase(address)) return address;
  const url = new URL(address);
  url.searchParams.set('sslmode', 'require');
  url.searchParams.set('sslaccept', 'strict');
  url.searchParams.set('sslcert', supabaseCertificate);
  // Its own limit of 5 seconds is short for a database far away.
  url.searchParams.set('connect_timeout', '30');
  return url.href;
}
