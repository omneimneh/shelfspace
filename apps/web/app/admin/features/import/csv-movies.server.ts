import { readCast } from '../movies/lines.ts';
import type { MovieValues } from '../movies/movie-values.server.ts';
import { readTable } from './csv.ts';

const MOST_ROWS = 200;

/** Several names in one cell are split by this, because names have commas. */
const BETWEEN_NAMES = ';';

type FileMovies = { movies: MovieValues[]; problems: string[] };

/** Reads movies from a file, and names the rows that miss a needed fact. */
export function readCsvMovies(text: string): FileMovies {
  const rows = readTable(text);
  if (rows.length > MOST_ROWS)
    return {
      movies: [],
      problems: [`Use up to ${MOST_ROWS} movies in one file.`],
    };
  if (rows.length === 0)
    return { movies: [], problems: ['This file has no movies.'] };
  const movies: MovieValues[] = [];
  const problems: string[] = [];
  rows.forEach((row, index) => {
    const movie = readRow(row);
    if (movie) movies.push(movie);
    // People count from 1, and the first row names the columns.
    else problems.push(`Row ${index + 2} needs a title, a year, and a genre.`);
  });
  return { movies, problems };
}

function readRow(row: Map<string, string>): MovieValues | null {
  const text = (column: string) => row.get(column) ?? '';
  const names = (column: string) =>
    text(column)
      .split(BETWEEN_NAMES)
      .map((name) => name.trim())
      .filter(Boolean);
  const year = Number(text('year'));
  const minutes = Number(text('minutes'));
  if (!text('title') || !text('genre') || !Number.isInteger(year) || !year)
    return null;
  return {
    title: text('title'),
    year,
    genre: text('genre'),
    overview: text('synopsis'),
    minutes: Number.isInteger(minutes) && minutes > 0 ? minutes : null,
    imdbId: text('imdb') || null,
    trailerId: text('trailer') || null,
    countries: names('countries'),
    directors: names('directors'),
    writers: names('writers'),
    composers: names('composers'),
    cast: readCast(names('cast').join('\n')),
    glow: null,
    poster: null,
  };
}
