import { data } from 'react-router';
import { suggestMovies } from '../features/search/suggestions.server.ts';
import type { Route } from './+types/suggestions';

/** Answers the search field while someone types. */
export async function loader({ request }: Route.LoaderArgs) {
  const words = new URL(request.url).searchParams.get('q') ?? '';
  return data(await suggestMovies(words), {
    headers: { 'cache-control': 'private, max-age=60' },
  });
}

// React Router drops the headers of a loader unless the page asks for them.
export const headers = ({ loaderHeaders }: Route.HeadersArgs) => loaderHeaders;
