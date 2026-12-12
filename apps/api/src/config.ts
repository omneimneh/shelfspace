import type { BucketSettings } from './features/images/image-store.ts';

export type Config = {
  databaseUrl: string;
  host: string;
  port: number;
  /** Critic scores need permission from their owners before they go public. */
  showCriticScores: boolean;
  isProduction: boolean;
  /** Signs sessions and email links. */
  authSecret: string;
  siteUrl: string;
  /** Open data sources ask who is calling, and block programs that hide it. */
  contactUrl: string;
  /** Where uploaded images are kept. */
  imageBucket: BucketSettings;
  /** Without it, emails are printed instead of sent. */
  resend: { apiKey: string; from: string } | null;
  /** The most emails that the whole site sends in a day. */
  emailsPerDay: number;
};

const SHORTEST_SECRET = 32;
/** Below the daily limit of a free Resend account. */
const EMAILS_PER_DAY = 90;

/** Stops the API at startup when a setting is missing or wrong. */
export function readConfig(env: NodeJS.ProcessEnv): Config {
  const isProduction = env.NODE_ENV === 'production';
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) throw new Error('Set DATABASE_URL. See .env.example.');
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535)
    throw new Error('PORT must be a number from 1 to 65535.');
  const authSecret = env.AUTH_SECRET ?? '';
  if (authSecret.length < SHORTEST_SECRET)
    throw new Error('AUTH_SECRET needs 32 characters. See .env.example.');
  const emailsPerDay = Number(env.EMAILS_PER_DAY || EMAILS_PER_DAY);
  if (!Number.isInteger(emailsPerDay) || emailsPerDay < 1)
    throw new Error('EMAILS_PER_DAY must be a whole number above 0.');
  return {
    databaseUrl,
    host: env.HOST ?? 'localhost',
    port,
    showCriticScores: env.SHOW_CRITIC_SCORES === 'true',
    isProduction,
    authSecret,
    siteUrl: readSiteUrl(env.SITE_URL, isProduction),
    contactUrl: env.CONTACT_URL || readSiteUrl(env.SITE_URL, isProduction),
    imageBucket: readImageBucket(env, isProduction),
    resend: readResend(env, isProduction),
    emailsPerDay,
  };
}

function readSiteUrl(value: string | undefined, isProduction: boolean) {
  if (!value && isProduction)
    throw new Error('Set SITE_URL, because emails link to the site.');
  const { origin, protocol } = new URL(value || 'http://localhost:5173');
  if (isProduction && protocol !== 'https:')
    throw new Error('SITE_URL must use https in production.');
  return origin;
}

function readImageBucket(env: NodeJS.ProcessEnv, isProduction: boolean) {
  const { IMAGE_BUCKET_URL: url = '', IMAGE_BUCKET_KEY_ID: keyId } = env;
  const { IMAGE_BUCKET_KEY: key } = env;
  if (!url || !keyId || !key)
    throw new Error('Set the IMAGE_BUCKET settings. See .env.example.');
  if (isProduction && !url.startsWith('https:'))
    throw new Error('IMAGE_BUCKET_URL must use https in production.');
  return { url: url.replace(/\/$/, ''), keyId, key };
}

function readResend(env: NodeJS.ProcessEnv, isProduction: boolean) {
  if (env.EMAIL_DELIVERY !== 'resend') {
    if (isProduction)
      throw new Error('Set EMAIL_DELIVERY to resend in production.');
    return null;
  }
  const { RESEND_API_KEY: apiKey, EMAIL_FROM: from } = env;
  if (!apiKey || !from) throw new Error('Set RESEND_API_KEY and EMAIL_FROM.');
  return { apiKey, from };
}
