import type { FeaturedMovie, Movie } from '../catalog/movie.ts';
import { sampleFeatured, sampleMovies } from '../catalog/sample-movies.ts';

export type HeroMovie = Movie & FeaturedMovie;

/**
 * Critic scores need permission from their owners before they go public.
 * When the switch is off, they never leave the server.
 */
export function getHomeData(showScores: boolean) {
  const movies = showScores
    ? sampleMovies
    : sampleMovies.map(({ scores: _hidden, ...movie }) => movie);

  const featured = sampleFeatured.flatMap((feature): HeroMovie[] => {
    const movie = movies.find(({ slug }) => slug === feature.slug);
    return movie ? [{ ...movie, ...feature }] : [];
  });

  return { movies, featured };
}
