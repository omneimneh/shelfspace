import { graphql, type TadaDocumentNode } from '@shelfspace/api-client/graphql';
import {
  FixableError,
  request as ask,
} from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
import { data, redirect } from 'react-router';
import { paths } from '../../paths.ts';
import { movieFields } from '../catalog/movie.ts';
import { loadPage } from '../catalog/pages.ts';

const MenuQuery = graphql(`
  query ListMenu {
    viewer {
      watchlist: list(name: WATCHLIST, limit: 1) {
        totalCount
      }
      watched: list(name: WATCHED, limit: 1) {
        totalCount
      }
      customLists {
        id
        name
        movieCount
      }
    }
  }
`);

/** Every list of the member, with its size. */
export async function getListMenu(request: Request) {
  const { viewer } = await ask(MenuQuery, {}, readSessionCookie(request));
  if (!viewer) throw data(null, { status: 401 });
  return viewer;
}

const ChoicesQuery = graphql(`
  query ListChoices($slug: String!) {
    viewer {
      customLists {
        id
        name
      }
      customListsWith(slug: $slug)
    }
  }
`);

/** The lists that a movie could join. Guests have none. */
export async function getListChoices(request: Request, slug: string) {
  const cookie = readSessionCookie(request);
  if (!cookie) return [];
  const { viewer } = await ask(ChoicesQuery, { slug }, cookie);
  return (viewer?.customLists ?? []).map(({ id, name }) => ({
    id,
    name,
    isOn: viewer?.customListsWith.includes(id) ?? false,
  }));
}

export type ListChoice = Awaited<ReturnType<typeof getListChoices>>[number];

const CustomListQuery = graphql(
  `
    query CustomList($id: ID!, $limit: Int!, $offset: Int!) {
      viewer {
        customList(id: $id) {
          movieCount
          movies(limit: $limit, offset: $offset) {
            ...MovieFields
          }
        }
      }
    }
  `,
  [movieFields],
);

export async function getCustomList(request: Request, url: URL, id: string) {
  const cookie = readSessionCookie(request);
  return loadPage(url, async (part) => {
    const { viewer } = await ask(CustomListQuery, { id, ...part }, cookie);
    if (!viewer?.customList) throw data(null, { status: 404 });
    const { movies, movieCount } = viewer.customList;
    return { movies, count: movieCount };
  });
}

const Create = graphql(`
  mutation CreateCustomList($name: String!, $slug: String) {
    list: createCustomList(name: $name, slug: $slug) {
      id
    }
  }
`);
const Rename = graphql(`
  mutation RenameCustomList($id: ID!, $name: String!) {
    renameCustomList(id: $id, name: $name) {
      id
    }
  }
`);
const Delete = graphql(`
  mutation DeleteCustomList($id: ID!) {
    deleteCustomList(id: $id)
  }
`);
const Put = graphql(`
  mutation PutOnCustomList($id: ID!, $slug: String!, $isOn: Boolean!) {
    putOnCustomList(id: $id, slug: $slug, isOn: $isOn)
  }
`);

/** Runs one change. Returns what went wrong, or null. */
export async function changeCustomList(
  request: Request,
  form: FormData,
): Promise<string | null> {
  const cookie = readSessionCookie(request);
  const run = <Result, Variables>(
    mutation: TadaDocumentNode<Result, Variables>,
    variables: Variables,
  ) => ask(mutation, variables, cookie);
  const read = (field: string) => {
    const value = form.get(field);
    return typeof value === 'string' ? value : '';
  };
  const [id, name, slug] = [read('id'), read('name'), read('slug')];
  try {
    switch (read('intent')) {
      case 'create': {
        const { list } = await run(Create, { name, slug: slug || null });
        // From a movie page, the member stays there.
        if (!slug) throw redirect(paths.customList(list.id));
        return null;
      }
      case 'rename':
        await run(Rename, { id, name });
        return null;
      case 'delete':
        await run(Delete, { id });
        throw redirect(paths.lists);
      case 'put':
        await run(Put, { id, slug, isOn: read('isOn') === 'yes' });
        return null;
      default:
        throw data(null, { status: 400 });
    }
  } catch (error) {
    if (error instanceof FixableError) return error.message;
    throw error;
  }
}
