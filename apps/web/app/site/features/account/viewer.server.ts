import { redirect } from 'react-router';
import { graphql } from '@shelfspace/api-client/graphql';
import { request as ask } from '@shelfspace/api-client/request.server';
import { paths } from '../../paths.ts';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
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
  const { viewer } = await ask(ViewerQuery, {}, cookie);
  return (
    viewer && {
      name: viewer.name,
      canOpenAdmin: viewer.permissions.length > 0,
    }
  );
}

/** Sends guests to sign in, and back to this address afterwards. */
export async function requireViewer(
  request: Request,
  { pathname, search }: URL,
) {
  const viewer = await getViewer(request);
  if (viewer) return viewer;
  throw redirect(paths.signIn(pathname + search));
}
