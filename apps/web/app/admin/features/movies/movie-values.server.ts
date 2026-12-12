import { FixableError } from '@shelfspace/api-client/request.server';
import { findLicense } from './licenses.ts';
import { readCast, readLines } from './lines.ts';

/** Reads the form as the API wants it. The API checks every value. */
export function readMovie(form: FormData, upload: string) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  const hasPoster = upload || text('hasPoster') || text('file');
  return {
    title: text('title'),
    year: readNumber(text('year')),
    genre: text('genre'),
    overview: text('overview'),
    minutes: text('minutes') ? readNumber(text('minutes')) : null,
    imdbId: text('imdbId') || null,
    trailerId: text('trailerId') || null,
    countries: readLines(text('countries')),
    directors: readLines(text('directors')),
    writers: readLines(text('writers')),
    composers: readLines(text('composers')),
    cast: readCast(text('cast')),
    glow: text('glow') || null,
    poster: hasPoster
      ? {
          upload: upload || null,
          file: text('file'),
          author: text('author') || null,
          source: text('source'),
          license: readLicense(text('license')),
        }
      : null,
  };
}

export type MovieValues = ReturnType<typeof readMovie>;

/** Anything else becomes 0, which the API refuses and explains. */
function readNumber(text: string) {
  const number = Number(text);
  return Number.isInteger(number) && Math.abs(number) < 1e6 ? number : 0;
}

function readLicense(value: string) {
  const license = findLicense(value);
  if (!license) throw new FixableError('Pick the license of the poster.');
  return license;
}
