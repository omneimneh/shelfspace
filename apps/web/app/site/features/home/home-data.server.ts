import { getDetails, listMovies } from '../catalog/catalog.server.ts';
import type { FeaturedMovie, Movie, MovieDetails } from '../catalog/movie.ts';
import { sampleFeatured } from '../catalog/sample-movies.ts';

export type HeroMovie = Movie &
  FeaturedMovie &
  Pick<MovieDetails, 'minutes' | 'trailerId'> & { cast: string[] };

export function getHomeData(showScores?: boolean) {
  const movies = listMovies(showScores);

  const featured = sampleFeatured.flatMap((feature): HeroMovie[] => {
    const movie = movies.find(({ slug }) => slug === feature.slug);
    if (!movie) return [];
    const { cast, ...details } = getDetails(feature.slug);
    return [
      {
        ...movie,
        ...feature,
        ...(details.minutes ? { minutes: details.minutes } : {}),
        ...(details.trailerId ? { trailerId: details.trailerId } : {}),
        cast: cast.slice(0, 3).map(({ name }) => name),
      },
    ];
  });

  return { movies, featured };
}
