import { graphql, type ResultOf } from '@shelfspace/api-client/graphql';
import { FixableError } from '@shelfspace/api-client/request.server';
import { ask } from '../viewer/ask.server.ts';
import { readFilters } from './filters.ts';
import { readStatus } from './statuses.ts';

const PAGE_SIZE = 50;
const LONGEST_SEARCH = 100;
const SHELF_SIZE = 12;

export const rowFields = graphql(`
  fragment MovieRow on AdminMovie {
    id
    slug
    title
    year
    genre
    glow
    directors
    trailerId
    scores {
      rottenTomatoes
    }
    status
    gaps
    poster {
      src
      width
      height
    }
  }
`);

const MoviesQuery = graphql(
  `
    query AdminMovies(
      $status: PublishStatus
      $search: String!
      $genre: String
      $decade: String
      $missing: MissingFact
      $sort: AdminMovieSort!
      $limit: Int!
      $offset: Int!
      $shelfSize: Int!
    ) {
      viewer {
        permissions
      }
      genres
      adminMovies(
        status: $status
        search: $search
        genre: $genre
        decade: $decade
        missing: $missing
        sort: $sort
        limit: $limit
        offset: $offset
      ) {
        totalCount
        readyCount
        showsScores
        movies {
          ...MovieRow
        }
      }
      drafts: adminMovies(status: DRAFT, limit: $shelfSize) {
        movies {
          ...MovieRow
        }
      }
    }
  `,
  [rowFields],
);

export type MovieRow = ResultOf<typeof rowFields>;

export async function loadMovies(request: Request) {
  const query = new URL(request.url).searchParams;
  const search = (query.get('q') ?? '').trim().slice(0, LONGEST_SEARCH);
  const status = readStatus(query.get('status'));
  const { genre, decade, missing, sort } = readFilters(query);
  const asked = Number(query.get('page') ?? 1);
  const page = Number.isInteger(asked) && asked > 0 && asked < 1000 ? asked : 1;
  const answer = await ask(request, MoviesQuery, {
    status: status.status,
    search,
    genre,
    decade,
    missing: missing.fact,
    sort: sort.sort,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
    shelfSize: SHELF_SIZE,
  });
  const { viewer, adminMovies, drafts, genres } = answer;
  const isFiltered = Boolean(search || status.status || genre || decade);
  const isWholeList = !isFiltered && !missing.fact && page === 1;
  return {
    search,
    statusName: status.name,
    filters: {
      genres,
      genre,
      decade,
      missing: missing.value,
      sort: sort.value,
    },
    count: adminMovies.totalCount,
    page,
    pageCount: Math.max(1, Math.ceil(adminMovies.totalCount / PAGE_SIZE)),
    readyCount: adminMovies.readyCount,
    showsScores: adminMovies.showsScores,
    movies: adminMovies.movies,
    drafts: isWholeList ? drafts.movies : [],
    permissions: viewer?.permissions ?? [],
  };
}

const Publish = graphql(`
  mutation PublishMovie($id: ID!) {
    movie: publishMovie(id: $id) {
      title
    }
  }
`);
const Unpublish = graphql(`
  mutation UnpublishMovie($id: ID!) {
    movie: unpublishMovie(id: $id) {
      title
    }
  }
`);
const PublishReady = graphql(`
  mutation PublishReadyMovies {
    count: publishReadyMovies
  }
`);

/** Shows one movie to visitors, and says so. */
export async function publishMovie(request: Request, id: string) {
  const { movie } = await ask(request, Publish, { id });
  return { note: `${movie.title} is live.` };
}

export async function unpublishMovie(request: Request, id: string) {
  const { movie } = await ask(request, Unpublish, { id });
  return { note: `${movie.title} is hidden from visitors again.` };
}

async function publishReady(request: Request) {
  const { count } = await ask(request, PublishReady, {});
  return {
    note: count === 1 ? '1 movie is live.' : `${count} movies are live.`,
  };
}

/** Shows or hides movies, and says what happened. */
export async function changeMovies(request: Request) {
  const form = await request.formData();
  const id = String(form.get('movieId') ?? '');
  try {
    switch (form.get('intent')) {
      case 'publish':
        return await publishMovie(request, id);
      case 'unpublish':
        return await unpublishMovie(request, id);
      case 'publish-ready':
        return await publishReady(request);
      default:
        return { note: 'Nothing changed. Please try again.' };
    }
  } catch (error) {
    if (error instanceof FixableError) return { note: error.message };
    throw error;
  }
}
