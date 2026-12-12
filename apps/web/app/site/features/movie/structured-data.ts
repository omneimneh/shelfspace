import type { MovieData } from './movie-data.server.ts';

/** Describes the movie to search engines. See https://schema.org/Movie. */
export function movieStructuredData(
  { movie, details }: MovieData,
  siteUrl?: string,
) {
  const person = (name: string) => ({ '@type': 'Person', name });
  return {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: details.overview,
    datePublished: String(movie.year),
    genre: movie.genre,
    director: person(movie.director),
    actor: details.cast.map(({ name }) => person(name)),
    ...(details.minutes ? { duration: `PT${details.minutes}M` } : {}),
    ...(siteUrl ? { image: new URL(movie.poster.src, siteUrl).href } : {}),
    sameAs: `https://www.imdb.com/title/${details.imdbId}/`,
  };
}
