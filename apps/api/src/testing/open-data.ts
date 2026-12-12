import type { OpenData, OpenMovie } from '../features/import/open-data.ts';
import { makeImage } from './make-image.ts';

const makeMovie = (changes: Partial<OpenMovie>): OpenMovie => ({
  wikidataId: 'Q1',
  title: 'Test Import',
  year: 1950,
  genre: 'Mystery',
  minutes: 90,
  imdbId: 'tt8888881',
  countries: ['France'],
  directors: ['Dee Rector'],
  writers: [],
  composers: [],
  cast: [{ name: 'Al Actor', role: 'The Butler' }],
  poster: {
    url: 'https://example.com/poster.webp',
    width: 440,
    height: 660,
    file: 'Test poster',
    author: 'Pat Painter',
    source: 'https://example.com/poster',
    license: 'CC_BY_4',
  },
  ...changes,
});

const movies = [
  makeMovie({}),
  makeMovie({ wikidataId: 'Q2', title: 'Vertigo', year: 1958, imdbId: null }),
  makeMovie({ wikidataId: 'Q3', title: 'Vertigo', imdbId: 'tt0052357' }),
  makeMovie({ wikidataId: 'Q4', title: 'Vertigo', year: 2011, imdbId: null }),
  makeMovie({
    wikidataId: 'Q5',
    title: 'Test Bare',
    poster: null,
    imdbId: null,
  }),
];

/** Invented open data, so tests never use the network. */
export const createTestOpenData = (): OpenData => ({
  search: async (words) =>
    movies
      .filter(({ title }) => title.toLowerCase().includes(words.toLowerCase()))
      .map(({ wikidataId }) => wikidataId),
  lookUp: async (ids) => ids,
  load: async (ids) =>
    movies.filter(({ wikidataId }) => ids.includes(wikidataId)),
  download: async () => Buffer.from(makeImage()),
});
