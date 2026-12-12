const SMALL_FORM = 64_000;
/** A poster of up to 2 MB, and its facts. */
const ADMIN_FORM = 2_300_000;

/**
 * Refuses a large form before anything reads it into memory. Guests can send
 * forms too, so this cannot wait for the check of the session.
 * @type {import('express').RequestHandler}
 */
export function limitBody(request, response, next) {
  const { headers, path } = request;
  // Only these two headers announce a body.
  const hasBody = 'content-length' in headers || 'transfer-encoding' in headers;
  if (!hasBody) return next();
  const length = Number(headers['content-length'] ?? Number.NaN);
  const isAdmin = /^\/admin(\/|\.|$)/i.test(path);
  if (length <= (isAdmin ? ADMIN_FORM : SMALL_FORM)) return next();
  // Throws the rest away. Hanging up early would hide the answer.
  request.resume();
  response.status(Number.isNaN(length) ? 411 : 413).end();
}
