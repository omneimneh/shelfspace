import type { Movie } from '../features/catalog/movie.ts';

/** A complete movie for tests. Pass only what the test is about. */
export function makeMovie(facts: Partial<Movie> = {}): Movie {
  return {
    slug: 'vertigo',
    title: 'Vertigo',
    year: 1958,
    genre: 'Thriller',
    directors: ['Alfred Hitchcock'],
    glow: '#ff4a1c',
    services: ['Netflix'],
    scores: null,
    poster: {
      src: '/posters/vertigo.webp',
      width: 440,
      height: 660,
      file: 'Vertigo',
      author: null,
      source: 'https://commons.wikimedia.org/wiki/File:Vertigo.jpg',
      license: null,
    },
    ...facts,
  };
}
