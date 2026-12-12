import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

const root = new URL('../..', import.meta.url).pathname.replace(
  /^\/(?=\w:)/,
  '',
);

export default defineConfig(({ command, mode }) => {
  // Local settings live in the root .env. Only these two reach this server.
  if (command === 'serve') {
    const { SHOW_CRITIC_SCORES, SITE_URL } = loadEnv(mode, root, '');
    if (SHOW_CRITIC_SCORES) process.env.SHOW_CRITIC_SCORES = SHOW_CRITIC_SCORES;
    if (SITE_URL) process.env.SITE_URL = SITE_URL;
  }
  return { plugins: [tailwindcss(), reactRouter()] };
});
