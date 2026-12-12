import type { MovieData } from './movie-data.server.ts';

/** Describes the movie to search engines. See https://schema.org/Movie. */
export function movieStructuredData({ movie }: MovieData, siteUrl?: string) {
  const person = (name: string) => ({ '@type': 'Person', name });
  return {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: movie.overview,
    datePublished: String(movie.year),
    genre: movie.genre,
    director: movie.directors.map(person),
    actor: movie.cast.map(({ name }) => person(name)),
    ...(movie.minutes ? { duration: `PT${movie.minutes}M` } : {}),
    ...(siteUrl ? { image: new URL(movie.poster.src, siteUrl).href } : {}),
    ...(movie.imdbId
      ? { sameAs: `https://www.imdb.com/title/${movie.imdbId}/` }
      : {}),
  };
}
