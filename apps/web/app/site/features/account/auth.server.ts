import { requestAuth } from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';

export type AuthResult = {
  ok: boolean;
  /** Why it failed, as a code from Better Auth or our API. */
  code: string | undefined;
  /** Send these with the next answer, so the browser keeps the session. */
  headers: Headers;
};

/** Passes a sign-in form on to the API. Browsers never reach the API directly. */
export async function postAuth(
  request: Request,
  path: string,
  body: Record<string, string> = {},
) {
  return readResult(
    await requestAuth(path, {
      method: 'POST',
      headers: {
        ...describeVisitor(request),
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    }),
  );
}

export async function verifyEmail(request: Request, token: string) {
  const path = `/verify-email?${new URLSearchParams({ token })}`;
  return readResult(
    await requestAuth(path, { headers: describeVisitor(request) }),
  );
}

async function readResult(response: Response): Promise<AuthResult> {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  for (const cookie of response.headers.getSetCookie())
    headers.append('Set-Cookie', cookie);
  if (response.ok) return { ok: true, code: undefined, headers };
  if (response.status === 429)
    return { ok: false, code: 'TOO_MANY_TRIES', headers };
  const { code }: { code?: string } = await response.json().catch(() => ({}));
  return { ok: false, code, headers };
}

function describeVisitor(request: Request) {
  const visitor: Record<string, string> = {};
  const origin = request.headers.get('Origin');
  if (origin) visitor.origin = origin;
  const cookie = readSessionCookie(request);
  if (cookie) visitor.cookie = cookie;
  // Anyone can send any header, so only the one that our proxy sets counts.
  const trusted = process.env.VISITOR_ADDRESS_HEADER;
  const address = trusted && request.headers.get(trusted);
  if (address) visitor['x-visitor-address'] = address;
  return visitor;
}
