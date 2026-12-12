export type Config = {
  databaseUrl: string;
  host: string;
  port: number;
  /** Critic scores need permission from their owners before they go public. */
  showCriticScores: boolean;
  isProduction: boolean;
};

/** Stops the API at startup when a setting is missing or wrong. */
export function readConfig(env: NodeJS.ProcessEnv): Config {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) throw new Error('Set DATABASE_URL. See .env.example.');
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535)
    throw new Error('PORT must be a number from 1 to 65535.');
  return {
    databaseUrl,
    host: env.HOST ?? 'localhost',
    port,
    showCriticScores: env.SHOW_CRITIC_SCORES === 'true',
    isProduction: env.NODE_ENV === 'production',
  };
}
