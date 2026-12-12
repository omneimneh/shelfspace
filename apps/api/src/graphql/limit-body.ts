import type { Plugin } from 'graphql-yoga';

/** Refuses a large request before anything reads it. */
export function limitBody(maxBytes: number): Plugin {
  return {
    onRequest({ request, endResponse, fetchAPI }) {
      if (request.method !== 'POST') return;
      const length = Number(
        request.headers.get('content-length') ?? Number.NaN,
      );
      if (length <= maxBytes) return;
      const status = Number.isNaN(length) ? 411 : 413;
      endResponse(new fetchAPI.Response(null, { status }));
    },
  };
}
