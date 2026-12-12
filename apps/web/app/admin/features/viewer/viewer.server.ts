import { graphql } from '@shelfspace/api-client/graphql';
import { data } from 'react-router';
import { ask, toSignIn } from './ask.server.ts';

const ViewerQuery = graphql(`
  query AdminViewer {
    viewer {
      name
      permissions
    }
  }
`);

/** Lets in only members whose role has at least one permission. */
export async function requireViewer(request: Request) {
  const { viewer } = await ask(request, ViewerQuery, {});
  if (!viewer) throw toSignIn(request);
  if (viewer.permissions.length === 0) throw data(null, { status: 403 });
  return viewer;
}
