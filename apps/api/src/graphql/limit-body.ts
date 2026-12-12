import type { Plugin } from 'graphql-yoga';

/** Refuses a large request before anything reads it. */
export function limitBody(limitFor: (path: string) => number): Plugin {
  return {
    onRequest({ request, url, endResponse, fetchAPI }) {
      if (request.method !== 'POST') return;
      const length = Number(
        request.headers.get('content-length') ?? Number.NaN,
      );
      if (length <= limitFor(url.pathname)) return;
      const status = Number.isNaN(length) ? 411 : 413;
      endResponse(new fetchAPI.Response(null, { status }));
    },
  };
}
