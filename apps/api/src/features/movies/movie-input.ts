import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import type { LicenseName } from '../catalog/licenses.ts';
import { PosterLicense } from './admin-movie-type.ts';
import { readImdbId, readTrailerId, readWebLink } from './links.ts';

const FIRST_FILM = 1888;
const YEARS_AHEAD = 5;
const LONGEST_MOVIE = 1000;
const LONGEST_LIST = 60;
const NEEDS_NO_CREDIT: LicenseName[] = ['PUBLIC_DOMAIN', 'CC0'];

const CastInput = builder.inputType('CastInput', {
  fields: (t) => ({
    name: t.string({ required: true }),
    role: t.string({ description: 'The character.' }),
  }),
});

const PosterInput = builder.inputType('PosterInput', {
  fields: (t) => ({
    upload: t.string({
      description: 'The name of a new image. Leave it out to keep the old one.',
    }),
    file: t.string({
      required: true,
      description: 'The name of the work at its source.',
    }),
    author: t.string(),
    source: t.string({ required: true, description: 'A link to the source.' }),
    license: t.field({ type: PosterLicense, required: true }),
  }),
});

export const MovieInputType = builder.inputType('MovieInput', {
  fields: (t) => ({
    title: t.string({ required: true }),
    year: t.int({ required: true }),
    genre: t.string({ required: true, description: 'One of `genres`.' }),
    overview: t.string({ required: true }),
    minutes: t.int(),
    imdbId: t.string({ description: 'An id, or a link to IMDb.' }),
    trailerId: t.string({ description: 'An id, or a link to YouTube.' }),
    countries: t.stringList({ required: true }),
    directors: t.stringList({ required: true }),
    writers: t.stringList({ required: true }),
    composers: t.stringList({ required: true }),
    cast: t.field({ type: [CastInput], required: true }),
    glow: t.string({ description: 'A color from the poster, as `#rrggbb`.' }),
    poster: t.field({ type: PosterInput }),
  }),
});

/** Cleans the input, and explains the first thing that is wrong. */
export function readMovie(input: typeof MovieInputType.$inferInput) {
  const { year, minutes, poster, glow } = input;
  const lastYear = new Date().getUTCFullYear() + YEARS_AHEAD;
  if (year < FIRST_FILM || year > lastYear)
    throw badInput(`Enter a year from ${FIRST_FILM} to ${lastYear}.`);
  if (minutes != null && (minutes < 1 || minutes > LONGEST_MOVIE))
    throw badInput(`Enter a length from 1 to ${LONGEST_MOVIE} minutes.`);
  if (glow && !/^#[\da-f]{6}$/i.test(glow))
    throw badInput('The glow must look like #2f7a5a.');
  return {
    title: readText('title', input.title, 200, true),
    year,
    genre: input.genre,
    overview: readText('synopsis', input.overview, 2000),
    minutes: minutes ?? null,
    imdbId: readId('IMDb', input.imdbId, readImdbId),
    trailerId: readId('YouTube', input.trailerId, readTrailerId),
    countries: readNames('countries', input.countries),
    directors: readNames('directors', input.directors),
    writers: readNames('writers', input.writers),
    composers: readNames('composers', input.composers),
    cast: readCast(input.cast),
    glow: glow?.toLowerCase(),
    poster: poster ? readPoster(poster) : null,
  };
}

export type CleanMovie = ReturnType<typeof readMovie>;

function readText(label: string, text: string, longest: number, must = false) {
  const clean = text.trim();
  if (must && !clean) throw badInput(`Enter the ${label}.`);
  if (clean.length > longest)
    throw badInput(`Use ${longest} characters or fewer for the ${label}.`);
  return clean;
}

function readId(
  site: string,
  text: string | null | undefined,
  read: (text: string) => string | null,
) {
  if (!text?.trim()) return null;
  const id = read(text);
  if (!id) throw badInput(`This is not a link to a movie on ${site}.`);
  return id;
}

/** Keeps the order, and drops empty and repeated names. */
function readNames(label: string, names: string[]) {
  if (names.length > LONGEST_LIST)
    throw badInput(`Enter up to ${LONGEST_LIST} ${label}.`);
  return [
    ...new Set(
      names.map((name) => readText(label, name, 100).replace(/\s+/g, ' ')),
    ),
  ].filter(Boolean);
}

function readCast(cast: (typeof CastInput.$inferInput)[]) {
  const roles = new Map(
    cast.map(({ name, role }) => [
      name.trim().replace(/\s+/g, ' '),
      readText('character', role ?? '', 100),
    ]),
  );
  return readNames(
    'actors',
    cast.map(({ name }) => name),
  ).map((name) => ({ name, role: roles.get(name) || null }));
}

function readPoster(poster: typeof PosterInput.$inferInput) {
  const source = readWebLink(poster.source);
  if (!source) throw badInput('Enter a web link to the source of the poster.');
  const author = readText('author', poster.author ?? '', 200) || null;
  if (!author && !NEEDS_NO_CREDIT.includes(poster.license))
    throw badInput('Enter the author, because this license asks for credit.');
  return {
    upload: poster.upload ?? null,
    file: readText('name of the poster', poster.file, 300, true),
    author,
    source,
    license: poster.license,
  };
}
