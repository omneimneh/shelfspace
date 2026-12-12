import { graphql } from '@shelfspace/api-client/graphql';
import {
  FixableError,
  request as ask,
} from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
import { data } from 'react-router';
import { offsetsUpTo, readPage } from '../catalog/pages.ts';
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

export async function getList(request: Request, name: ListName) {
  const cookie = readSessionCookie(request);
  const page = readPage(new URL(request.url).searchParams);
  const parts = await Promise.all(
    offsetsUpTo(page).map(async (part) => {
      const { viewer } = await ask(ListQuery, { name, ...part }, cookie);
      if (!viewer) throw data(null, { status: 401 });
      return viewer.list;
    }),
  );
  const movies = parts.flatMap(({ entries }) =>
    entries.map(({ movie }) => movie),
  );
  const count = parts[0]?.totalCount ?? 0;
  return { movies, count, nextPage: movies.length < count ? page + 1 : null };
}

const SetListMutation = graphql(`
  mutation SetList($slug: String!, $list: List) {
    setList(slug: $slug, list: $list)
  }
`);

/** Returns what went wrong, or null. */
export async function setList(request: Request): Promise<string | null> {
  const form = await request.formData();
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
