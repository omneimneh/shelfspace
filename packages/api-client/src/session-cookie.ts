/** Only this cookie goes to the API, because the others are not its business. */
const NAME = /^(__Secure-)?better-auth\.session_token=/;

export function readSessionCookie(request: Request) {
  return request.headers
    .get('Cookie')
    ?.split(/; */)
    .find((pair) => NAME.test(pair));
}
