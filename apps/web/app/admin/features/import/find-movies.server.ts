import { FixableError } from '@shelfspace/api-client/request.server';
import { ask } from '../viewer/ask.server.ts';
import { readCsvMovies } from './csv-movies.server.ts';
import type { Found } from './found.ts';
import { FindQuery, MatchQuery } from './import-queries.ts';
import { readIds, readSource } from './sources.ts';

/** Looks up the words or ids that stand in the address. */
export async function loadImport(request: Request) {
  const query = new URL(request.url).searchParams;
  const source = readSource(query.get('from'));
  const text = (query.get('q') ?? '').trim().slice(0, 2000);
  const ids = source === 'ids' ? readIds(text) : [];
  const page = { source, text };
  if (source === 'search' ? !text : !ids.length) {
    // An empty question still checks the permission to open this page.
    await ask(request, MatchQuery, { movies: [] });
    const isWrong = source === 'ids' && text;
    return {
      ...page,
      found: null,
      problem: isWrong ? 'We see no ids here.' : '',
    };
  }
  try {
    const found = await findOpen(
      request,
      source === 'search' ? { search: text } : { ids },
    );
    const missing = source === 'ids' ? ids.length - found.length : 0;
    const problem =
      missing > 0 ? `Wikidata has no movie for ${missing} of these ids.` : '';
    return { ...page, found, problem };
  } catch (error) {
    if (error instanceof FixableError)
      return { ...page, found: null, problem: error.message };
    throw error;
  }
}

async function findOpen(
  request: Request,
  words: { search: string } | { ids: string[] },
) {
  const { findOpenMovies } = await ask(request, FindQuery, words);
  return findOpenMovies.map(({ wikidataId, poster, ...movie }): Found => {
    const { url: src = '', width = 0, height = 0 } = poster ?? {};
    return {
      ...movie,
      key: wikidataId,
      poster: poster && { src, width, height },
    };
  });
}

/** Reads movies from a CSV file, and compares them with the catalog. */
export async function readFile(request: Request, text: string) {
  const { movies, problems } = readCsvMovies(text);
  const facts = movies.map((values) => {
    const { title, year, directors, countries, minutes } = values;
    const [imdbId = null] = readIds(values.imdbId ?? '');
    return { title, year, directors, countries, minutes, imdbId };
  });
  const { matchMovies } = await ask(request, MatchQuery, {
    movies: facts.map(({ title, year, imdbId }) => ({ title, year, imdbId })),
  });
  const found = movies.map((values, index): Found => {
    const { title, year, directors, countries, minutes } = values;
    return {
      key: `row ${index + 1}`,
      title,
      year,
      directors,
      countries,
      minutes,
      imdbId: facts[index]?.imdbId ?? null,
      poster: null,
      match: matchMovies[index] ?? null,
      values,
    };
  });
  return { found, problems };
}
