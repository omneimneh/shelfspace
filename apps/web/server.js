/**
 * Starts the build with the public address of the site. A host such as Railway
 * handles https, so the framework sees http and would refuse every form.
 */
export * from './build/server/index.js';

const { SITE_URL } = process.env;
if (!SITE_URL) throw new Error('Set SITE_URL. See .env.example.');

export const allowedActionOrigins = [new URL(SITE_URL).host];
