import { getListedMovies } from '../features/lists/lists.server.ts';
import { MovieReel } from '../features/reel/movie-reel.tsx';
import { getReel } from '../features/reel/reel-data.server.ts';
import { MessagePage } from '../features/shell/message-page.tsx';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/reel';

/** A wheel with one poster has nowhere to turn. */
const FEWEST_MOVIES = 2;

export async function loader({ request }: Route.LoaderArgs) {
  const { seed, movies } = await getReel(new URL(request.url).searchParams);
  const slugs = movies.map(({ slug }) => slug);
  return {
    seed,
    movies,
    listed: await getListedMovies(request, slugs),
    siteUrl: process.env.SITE_URL,
  };
}

export const meta = ({ loaderData }: Route.MetaArgs) =>
  pageMeta({
    title: 'Spin the reel | Shelfspace',
    description:
      'Nobody can pick a movie? Throw the reel of posters, and watch the one it stops on.',
    path: paths.reel,
    siteUrl: loaderData?.siteUrl,
  });

export default function ReelPage({ loaderData }: Route.ComponentProps) {
  const { seed, movies, listed } = loaderData;
  if (movies.length < FEWEST_MOVIES)
    return (
      <MessagePage title="Empty reel">
        The reel needs a few more movies before it can turn.
      </MessagePage>
    );
  return <MovieReel key={seed} movies={movies} listed={listed} />;
}
