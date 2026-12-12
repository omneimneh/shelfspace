import type { TadaDocumentNode } from '@shelfspace/api-client/graphql';
import { request as askApi } from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
import { redirect } from 'react-router';
import { paths } from '../../paths.ts';

/**
 * Asks the API as the visitor. Guests go to sign in, and back here afterwards.
 * The API checks every permission, and refuses with status 403.
 */
export async function ask<Result, Variables>(
  request: Request,
  query: TadaDocumentNode<Result, Variables>,
  variables: Variables,
) {
  const cookie = readSessionCookie(request);
  if (!cookie) throw toSignIn(request);
  try {
    return await askApi(query, variables, cookie);
  } catch (error) {
    if (statusOf(error) === 401) throw toSignIn(request);
    throw error;
  }
}

export function toSignIn(request: Request) {
  const { pathname, searchParams } = new URL(request.url);
  // React Router adds these when it loads a page without leaving the last one.
  const page = pathname.replace(/\.data$/, '');
  searchParams.delete('_routes');
  // A form sends its own address, which is the page that shows it.
  return redirect(
    paths.signIn(`${page}${searchParams.size ? '?' : ''}${searchParams}`),
  );
}

/** Reads the status of an error that `data()` made. */
function statusOf(error: unknown) {
  return (error as { init?: { status?: number } | null }).init?.status;
}
