import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import type { Database } from '../../database/database.ts';
import type { SendEmail } from '../../email/send-email.ts';
import {
  alreadyJoined,
  confirmEmail,
  resetPassword,
} from './account-emails.ts';
import { hashPassword, verifyPassword } from './password.ts';

const LONGEST_NAME = 80;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The site sets this header to the address of the visitor. */
export const VISITOR_HEADER = 'x-visitor-address';

export type AuthSettings = {
  database: Database;
  sendEmail: SendEmail;
  secret: string;
  /** The public address of the site, where every link leads. */
  siteUrl: string;
};

export function createAuth({
  database,
  sendEmail,
  secret,
  siteUrl,
}: AuthSettings) {
  const link = (path: string, token: string) =>
    `${siteUrl}${path}?${new URLSearchParams({ token })}`;

  return betterAuth({
    database: prismaAdapter(database, {
      provider: 'postgresql',
      transaction: true,
    }),
    secret,
    baseURL: siteUrl,
    basePath: '/auth',
    trustedOrigins: [siteUrl],
    telemetry: { enabled: false },
    emailAndPassword: {
      enabled: true,
      // Without this, anyone could take the address of a stranger.
      requireEmailVerification: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      password: { hash: hashPassword, verify: verifyPassword },
      resetPasswordTokenExpiresIn: HOUR,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) =>
        sendEmail(resetPassword(user.email, link('/reset-password', token))),
      onExistingUserSignUp: async ({ user }) =>
        sendEmail(alreadyJoined(user.email, siteUrl)),
    },
    emailVerification: {
      expiresIn: HOUR,
      sendOnSignUp: true,
      sendOnSignIn: true,
      // The link proves the address, and the password proves the person.
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, token }) =>
        sendEmail(confirmEmail(user.email, link('/verify-email', token))),
    },
    verification: { storeIdentifier: 'hashed' },
    session: { expiresIn: 30 * DAY, disableSessionRefresh: true },
    rateLimit: {
      enabled: true,
      // Memory would forget the counts on every restart.
      storage: 'database',
      window: MINUTE,
      max: 60,
      customRules: {
        '/sign-in/email': { window: 15 * MINUTE, max: 20 },
        '/sign-up/email': { window: HOUR, max: 10 },
        '/request-password-reset': { window: HOUR, max: 5 },
        '/reset-password': { window: HOUR, max: 10 },
        '/verify-email': { window: HOUR, max: 20 },
      },
    },
    advanced: {
      // The library turns these checks off in tests, unless we ask for them.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      database: { generateId: false },
      ipAddress: { ipAddressHeaders: [VISITOR_HEADER] },
    },
    hooks: {
      // Runs before the search for the email, so the answer reveals nothing.
      before: createAuthMiddleware(async ({ path, body }) => {
        if (path !== '/sign-up/email') return;
        const name = typeof body?.name === 'string' ? body.name.trim() : '';
        if (!name || name.length > LONGEST_NAME)
          throw new APIError('BAD_REQUEST', { code: 'INVALID_NAME' });
      }),
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const user = await database.user.findUnique({
              where: { id: session.userId },
              select: { suspendedAt: true },
            });
            if (!user || user.suspendedAt)
              throw new APIError('FORBIDDEN', { code: 'ACCOUNT_SUSPENDED' });
            return { data: { ...session, ipAddress: null, userAgent: null } };
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
