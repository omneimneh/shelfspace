import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts, because the React Router plugin needs a server.
export default defineConfig({
  test: { include: ['app/**/*.test.{ts,tsx}'] },
});
