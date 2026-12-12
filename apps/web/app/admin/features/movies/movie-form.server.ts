import { graphql, type ResultOf } from '@shelfspace/api-client/graphql';
import {
  FixableError,
  uploadImage,
} from '@shelfspace/api-client/request.server';
import { readSessionCookie } from '@shelfspace/api-client/session-cookie';
import { data, redirect } from 'react-router';
import { paths } from '../../paths.ts';
import { ask, toSignIn } from '../viewer/ask.server.ts';
import { explainProblems, type Outcome } from '../viewer/outcome.server.ts';
import { type MovieValues, readMovie } from './movie-values.server.ts';
import { publishMovie, rowFields, unpublishMovie } from './movies.server.ts';

/** One image of up to 2 MB, and the text around it. */
const LARGEST_FORM = 2_200_000;

const FormQuery = graphql(`
  query MovieForm {
    viewer {
      permissions
    }
    genres
  }
`);

const MovieQuery = graphql(
  `
    query AdminMovie($id: ID!) {
      viewer {
        permissions
      }
      genres
      movie: adminMovie(id: $id) {
        ...MovieRow
        overview
        writers
        composers
        cast {
          name
          role
        }
        minutes
        imdbId
        countries
        poster {
          file
          author
          source
          license
        }
      }
    }
  `,
  [rowFields],
);

export type EditedMovie = NonNullable<ResultOf<typeof MovieQuery>['movie']>;

/** `upload` is an image that is stored already, so nobody must pick it again. */
export type FormOutcome = Outcome & { upload?: string };

export async function loadNewMovie(request: Request) {
  const { viewer, genres } = await ask(request, FormQuery, {});
  const permissions = viewer?.permissions ?? [];
  if (!permissions.includes('EDIT_MOVIES')) throw data(null, { status: 403 });
  return { genres, permissions };
}

export async function loadMovie(request: Request, id: string) {
  const { viewer, genres, movie } = await ask(request, MovieQuery, { id });
  if (!movie) throw data(null, { status: 404 });
  return { genres, movie, permissions: viewer?.permissions ?? [] };
}

const Create = graphql(`
  mutation CreateMovie($movie: MovieInput!) {
    createMovie(movie: $movie) {
      id
    }
  }
`);
const Update = graphql(`
  mutation UpdateMovie($id: ID!, $movie: MovieInput!) {
    updateMovie(id: $id, movie: $movie) {
      title
    }
  }
`);
const Delete = graphql(`
  mutation DeleteMovie($id: ID!) {
    deleteMovie(id: $id)
  }
`);

export function createMovie(request: Request) {
  return saveForm(request, async (movie, intent) => {
    const { createMovie } = await ask(request, Create, { movie });
    const { id } = createMovie;
    // The new page says what is missing, if it cannot go live yet.
    if (intent === 'publish')
      await explainProblems(() => publishMovie(request, id));
    return redirect(paths.movie(id));
  });
}

export function changeMovie(request: Request, id: string) {
  return saveForm(request, async (movie, intent) => {
    if (intent === 'delete') {
      await ask(request, Delete, { id });
      return redirect(paths.movies);
    }
    const { updateMovie } = await ask(request, Update, { id, movie });
    if (intent === 'publish') return publishMovie(request, id);
    if (intent === 'unpublish') return unpublishMovie(request, id);
    return { note: `Saved ${updateMovie.title}.` };
  });
}

type Save = (
  movie: MovieValues,
  intent: FormDataEntryValue | null,
) => Promise<Response | Outcome>;

async function saveForm(
  request: Request,
  save: Save,
): Promise<Response | FormOutcome> {
  const cookie = readSessionCookie(request);
  if (!cookie) throw toSignIn(request);
  // Reading the form keeps all of it in memory, so check its size first.
  const size = Number(request.headers.get('content-length') ?? Number.NaN);
  if (!(size <= LARGEST_FORM))
    return { problem: 'This image is too large. Use a file of up to 2 MB.' };
  const form = await request.formData();
  let upload = String(form.get('upload') ?? '');
  try {
    const image = form.get('image');
    if (image instanceof File && image.size)
      upload = await uploadImage(image, cookie);
    return await save(readMovie(form, upload), form.get('intent'));
  } catch (error) {
    if (error instanceof FixableError)
      return { problem: error.message, upload };
    throw error;
  }
}
