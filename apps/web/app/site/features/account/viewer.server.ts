import { redirect } from 'react-router';
import { graphql } from '../../api/graphql.ts';
import { request as ask } from '../../api/request.server.ts';
import { paths } from '../../paths.ts';
import { readSessionCookie } from './session-cookie.server.ts';
import type { Viewer } from './viewer.ts';

const ViewerQuery = graphql(`
  query Viewer {
    viewer {
      name
      permissions
    }
  }
`);

/** Returns null for guests, without a call to the API. */
export async function getViewer(request: Request): Promise<Viewer | null> {
  const cookie = readSessionCookie(request);
  if (!cookie) return null;
  const { viewer } = await ask(ViewerQuery, undefined, cookie);
  return (
    viewer && {
      name: viewer.name,
      canOpenAdmin: viewer.permissions.length > 0,
    }
  );
}

/** Sends guests to sign in, and back here afterwards. */
export async function requireViewer(request: Request) {
  const viewer = await getViewer(request);
  if (viewer) return viewer;
  const { pathname, search } = new URL(request.url);
  throw redirect(paths.signIn(pathname + search));
}
