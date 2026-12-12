import { data, isRouteErrorResponse } from 'react-router';
import { getListChoices } from '../features/lists/custom-lists.server.ts';
import { getListedMovies } from '../features/lists/lists.server.ts';
import { MovieCast } from '../features/movie/movie-cast.tsx';
import { getMovieData } from '../features/movie/movie-data.server.ts';
import { MovieFacts } from '../features/movie/movie-facts.tsx';
import { MovieHero } from '../features/movie/movie-hero.tsx';
import { MovieRatings } from '../features/movie/movie-ratings.tsx';
import { movieStructuredData } from '../features/movie/structured-data.ts';
import { WatchNext } from '../features/movie/watch-next.tsx';
import { WhereToWatch } from '../features/movie/where-to-watch.tsx';
import { MessagePage } from '../features/shell/message-page.tsx';
import { pageMeta, readSiteUrl } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/movie';

export async function loader({ params, request }: Route.LoaderArgs) {
  const [movieData, listed, choices] = await Promise.all([
    getMovieData(params.slug),
    getListedMovies(request, [params.slug]),
    getListChoices(request, params.slug),
  ]);
  if (!movieData) throw data(null, { status: 404 });
  return { movieData, listed, choices };
}

export const meta = ({ loaderData, matches }: Route.MetaArgs) => {
  if (!loaderData) {
    return [
      { title: 'Movie not found | Shelfspace' },
      { name: 'robots', content: 'noindex' },
    ];
  }
  const { movieData } = loaderData;
  const { movie, scene } = movieData;
  return [
    ...pageMeta(matches, {
      title: `${movie.title} (${movie.year})`,
      description: movie.overview,
      path: paths.movie(movie.slug),
      image: {
        ...(scene ?? movie.poster),
        alt: scene ? `A scene from ${movie.title}` : `Poster of ${movie.title}`,
      },
    }),
    { 'script:ld+json': movieStructuredData(movieData, readSiteUrl(matches)) },
  ];
};

export default function MoviePage({ loaderData }: Route.ComponentProps) {
  const { movieData, listed, choices } = loaderData;
  const { movie, related, availability } = movieData;
  return (
    // A new movie starts fresh, with no choices left from the last one.
    <article key={movie.slug}>
      <MovieHero data={movieData} listed={listed} choices={choices} />
      <div className="grid items-start gap-x-[4vw] gap-y-11 gutter pt-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <MovieFacts data={movieData} />
        <MovieRatings data={movieData} />
        <WhereToWatch availability={availability} />
      </div>
      <MovieCast cast={movie.cast} />
      <WatchNext groups={related} />
    </article>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <MessagePage title="Lost reel">
        We do not have this movie. Check the address, or browse the others.
      </MessagePage>
    );
  }
  throw error;
}
