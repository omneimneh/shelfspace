import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

const root = new URL('../..', import.meta.url).pathname.replace(
  /^\/(?=\w:)/,
  '',
);

export default defineConfig(({ command, mode }) => {
  // Local settings live in the root .env. Only these reach this server.
  if (command === 'serve') {
    const { API_URL, SITE_URL } = loadEnv(mode, root, '');
    if (API_URL) process.env.API_URL = API_URL;
    if (SITE_URL) process.env.SITE_URL = SITE_URL;
  }
  return {
    plugins: [tailwindcss(), reactRouter()],
    build: {
      // The security policy allows fonts only as files.
      assetsInlineLimit: (file) =>
        file.endsWith('.woff2') ? false : undefined,
    },
  };
});
