import { randomBytes } from 'node:crypto';
import { PassThrough } from 'node:stream';
import { createReadableStreamFromReadable } from '@react-router/node';
import { isbot } from 'isbot';
import { renderToPipeableStream } from 'react-dom/server';
import { type EntryContext, ServerRouter } from 'react-router';
import { contentSecurityPolicy } from './security-policy.ts';

const LONGEST_RENDER = 6_000;

/** Data for a page can be private too, so a loader must ask for a cache. */
export function handleDataRequest(response: Response) {
  if (!response.headers.has('cache-control'))
    response.headers.set('cache-control', 'private, no-cache');
  return response;
}

/** Renders a page, and allows only its own scripts to run. */
export default function handleRequest(
  request: Request,
  status: number,
  headers: Headers,
  context: EntryContext,
) {
  const nonce = randomBytes(16).toString('base64');
  headers.set('content-type', 'text/html; charset=utf-8');
  // Pages can show a member's name and lists, so no shared cache may keep them.
  headers.set('cache-control', 'private, no-cache');
  // The development server adds scripts of its own.
  if (import.meta.env.PROD)
    headers.set('content-security-policy', contentSecurityPolicy(nonce));
  if (request.method === 'HEAD') return new Response(null, { status, headers });

  // Crawlers get the finished page in one piece.
  const ready = isbot(request.headers.get('user-agent'))
    ? 'onAllReady'
    : 'onShellReady';

  return new Promise<Response>((resolve, reject) => {
    let hasStarted = false;
    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={context} url={request.url} nonce={nonce} />,
      {
        nonce,
        [ready]() {
          hasStarted = true;
          const body = new PassThrough();
          pipe(body);
          resolve(
            new Response(createReadableStreamFromReadable(body), {
              status,
              headers,
            }),
          );
        },
        onShellError: reject,
        onError(error: unknown) {
          status = 500;
          // Earlier errors reject the promise, and are logged there.
          if (hasStarted) console.error(error);
        },
      },
    );
    setTimeout(abort, LONGEST_RENDER).unref();
  });
}
