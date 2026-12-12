import { CriticsShelf } from '../features/home/critics-shelf.tsx';
import { FeaturedMovies } from '../features/home/featured-movies.tsx';
import { GenreShelf } from '../features/home/genre-shelf.tsx';
import { getHomeData } from '../features/home/home-data.server.ts';
import { ReelInvite } from '../features/home/reel-invite.tsx';
import { ServiceShelf } from '../features/home/service-shelf.tsx';
import { TimeMachine } from '../features/home/time-machine.tsx';
import { getListedMovies } from '../features/lists/lists.server.ts';
import { pageMeta } from '../page-meta.ts';
import type { Route } from './+types/home';

export async function loader({ request }: Route.LoaderArgs) {
  const { movies, featured } = await getHomeData();
  const slugs = featured.map(({ slug }) => slug);
  return {
    movies,
    featured,
    listed: await getListedMovies(request, slugs),
    thisYear: new Date().getFullYear(),
    siteUrl: process.env.SITE_URL,
  };
}

export const meta = ({ loaderData }: Route.MetaArgs) =>
  pageMeta({
    title: 'Shelfspace | Find a movie to watch tonight',
    description:
      'Browse classic and new movies by genre, age, and streaming service. Watch trailers, or spin the reel when nobody can pick.',
    path: '/',
    image: loaderData?.featured[0]?.scene.src,
    siteUrl: loaderData?.siteUrl,
  });

export default function Home({ loaderData }: Route.ComponentProps) {
  const { movies, featured, listed, thisYear } = loaderData;
  return (
    <>
      <FeaturedMovies movies={featured} listed={listed} />
      <ServiceShelf movies={movies} />
      <CriticsShelf movies={movies} />
      <ReelInvite movies={movies} />
      <GenreShelf movies={movies} />
      <TimeMachine movies={movies} thisYear={thisYear} />
    </>
  );
}
