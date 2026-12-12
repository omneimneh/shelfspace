import type { Plugin } from 'graphql-yoga';
import type { Auth } from './auth.ts';

/** Better Auth has many more routes. The site uses only these. */
const routes = new Set([
  'POST /auth/sign-up/email',
  'POST /auth/sign-in/email',
  'POST /auth/sign-out',
  'POST /auth/request-password-reset',
  'POST /auth/reset-password',
  'GET /auth/verify-email',
]);

/** Answers sign-in requests next to the GraphQL endpoint. */
export function authRoutes(auth: Auth): Plugin {
  return {
    async onRequest({ request, url, endResponse, fetchAPI }) {
      if (!url.pathname.startsWith('/auth')) return;
      endResponse(
        routes.has(`${request.method} ${url.pathname}`)
          ? await auth.handler(request)
          : new fetchAPI.Response(null, { status: 404 }),
      );
    },
  };
}
