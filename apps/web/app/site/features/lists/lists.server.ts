import { graphql } from '@shelfspace/api-client/graphql';
import {
  FixableError,
  request as ask,
} from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
import { data } from 'react-router';
import { loadPage } from '../catalog/pages.ts';
import { movieFields } from '../catalog/movie.ts';
import { type ListedMovies, type ListName, toListName } from './list-name.ts';

const LONGEST_SLUG = 200;

const ListedQuery = graphql(`
  query Listed($slugs: [String!]!) {
    viewer {
      listed(slugs: $slugs) {
        list
        movie {
          slug
        }
      }
    }
  }
`);

/** Finds the lists of a few movies, without a call to the API for guests. */
export async function getListedMovies(
  request: Request,
  slugs: string[],
): Promise<ListedMovies> {
  const cookie = readSessionCookie(request);
  if (!cookie) return null;
  const { viewer } = await ask(ListedQuery, { slugs }, cookie);
  return (
    viewer &&
    Object.fromEntries(
      viewer.listed.map(({ list, movie }) => [movie.slug, list]),
    )
  );
}

const ListQuery = graphql(
  `
    query List($name: List!, $limit: Int!, $offset: Int!) {
      viewer {
        list(name: $name, limit: $limit, offset: $offset) {
          totalCount
          entries {
            movie {
              ...MovieFields
            }
          }
        }
      }
    }
  `,
  [movieFields],
);

export async function getList(request: Request, url: URL, name: ListName) {
  const cookie = readSessionCookie(request);
  return loadPage(url, async (part) => {
    const { viewer } = await ask(ListQuery, { name, ...part }, cookie);
    if (!viewer) throw data(null, { status: 401 });
    const { entries, totalCount } = viewer.list;
    return { movies: entries.map(({ movie }) => movie), count: totalCount };
  });
}

const SetListMutation = graphql(`
  mutation SetList($slug: String!, $list: List) {
    setList(slug: $slug, list: $list)
  }
`);

/** Returns what went wrong, or null. */
export async function setList(
  request: Request,
  form: FormData,
): Promise<string | null> {
  const slug = form.get('slug');
  if (typeof slug !== 'string' || !slug || slug.length > LONGEST_SLUG)
    throw data(null, { status: 400 });
  const list = toListName(form.get('list'));
  try {
    await ask(SetListMutation, { slug, list }, readSessionCookie(request));
    return null;
  } catch (error) {
    if (error instanceof FixableError) return error.message;
    throw error;
  }
}
