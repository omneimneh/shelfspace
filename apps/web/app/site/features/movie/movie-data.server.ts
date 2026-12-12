import { getDetails, listMovies } from '../catalog/catalog.server.ts';
import { sampleFeatured } from '../catalog/sample-movies.ts';
import { sampleOffers } from './offers.ts';
import { relatedMovies } from './related.server.ts';

export function getMovieData(slug: string, showScores?: boolean) {
  const movies = listMovies(showScores);
  const movie = movies.find((candidate) => candidate.slug === slug);
  if (!movie) return null;
  const feature = sampleFeatured.find((candidate) => candidate.slug === slug);
  return {
    movie,
    details: getDetails(slug),
    hook: feature?.hook,
    scene: feature?.scene,
    related: relatedMovies(movie, movies),
    availability: sampleOffers(movie),
  };
}

export type MovieData = NonNullable<ReturnType<typeof getMovieData>>;
