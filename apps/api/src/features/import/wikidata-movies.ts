import { loadPosters } from './commons-posters.ts';
import { pickGenre } from './genres.ts';
import type { OpenData, OpenMovie } from './open-data.ts';
import { remember } from './remember.ts';
import {
  createWikimediaApi,
  inBatches,
  type WikimediaApi,
} from './wikimedia-api.ts';

const WIKIDATA = 'www.wikidata.org';
const MOST_FOUND = '12';
const MOST_ACTORS = 8;

/** Films, and the most common kinds of film. */
const FILM_KINDS = ['Q11424', 'Q226730', 'Q24862', 'Q202866', 'Q506240'];
const IS_FILM = `haswbstatement:${FILM_KINDS.map((id) => `P31=${id}`).join('|')}`;

/** Facts from Wikidata, and posters from Wikimedia Commons. */
export function createWikidata(agent: string): OpenData {
  const api = createWikimediaApi(agent);
  return {
    search: (words) =>
      // Quotes and colons have a meaning in this search, so only words stay.
      find(api, `${words.replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} ${IS_FILM}`),
    async lookUp(ids) {
      const imdbIds = ids.filter((id) => id.startsWith('tt'));
      const found = imdbIds.length
        ? await find(
            api,
            `haswbstatement:${imdbIds.map((id) => `P345=${id}`).join('|')}`,
            '50',
          )
        : [];
      return [...ids.filter((id) => id.startsWith('Q')), ...found];
    },
    load: remember((ids: string[]) => loadMovies(api, ids)),
    async download({ url }) {
      const response = await api.get(url);
      return response ? Buffer.from(await response.arrayBuffer()) : null;
    },
  };
}

async function find(api: WikimediaApi, words: string, limit = MOST_FOUND) {
  const { query } = await api.ask<{ query: { search: { title: string }[] } }>(
    WIKIDATA,
    { action: 'query', list: 'search', srlimit: limit, srsearch: words },
  );
  return query.search.map(({ title }) => title);
}

type Claim = {
  rank: string;
  mainsnak: { datavalue?: { value: unknown } };
  qualifiers?: Record<string, { datavalue?: { value: unknown } }[]>;
};
export type Entity = {
  id: string;
  labels?: Record<string, { value: string }>;
  claims?: Record<string, Claim[]>;
};

const loadEntities = (api: WikimediaApi, ids: string[], props: string) =>
  inBatches(ids, async (batch) => {
    const { entities } = await api.ask<{ entities: Record<string, Entity> }>(
      WIKIDATA,
      {
        action: 'wbgetentities',
        ids: batch,
        props,
        // "mul" holds names that are the same in every language.
        languages: 'en|mul',
      },
    );
    return Object.values(entities);
  });

async function loadMovies(api: WikimediaApi, ids: string[]) {
  const movies = await loadEntities(api, ids, 'labels|claims');
  const linked = movies.flatMap((movie) => [
    ...['P57', 'P58', 'P86', 'P136', 'P495'].flatMap((fact) =>
      readIds(movie, fact),
    ),
    ...readCast(movie).flatMap(({ actor, role }) => [actor, role ?? '']),
  ]);
  const [names, posters] = await Promise.all([
    loadEntities(
      api,
      linked.filter((id) => /^Q\d+$/.test(id)),
      'labels',
    ),
    loadPosters(api, movies.flatMap(readPosterFile)),
  ]);
  const labels = new Map(names.map((item) => [item.id, readLabel(item)]));
  return movies.flatMap((movie) => {
    const facts = readFacts(movie, (id) => labels.get(id) ?? '');
    const [file = ''] = readPosterFile(movie);
    return facts ? [{ ...facts, poster: posters.get(file) ?? null }] : [];
  });
}

/** Returns null for anything that is not a movie with a title and a year. */
export function readFacts(
  movie: Entity,
  nameOf: (id: string) => string,
): Omit<OpenMovie, 'poster'> | null {
  const title = readLabel(movie);
  const year = readYear(movie);
  const names = (fact: string) =>
    readIds(movie, fact).map(nameOf).filter(Boolean);
  // Only movies have a director here. Wikidata also knows books and songs.
  if (!title || !year || !movie.claims?.P57) return null;
  const [imdbId] = readValues(movie, 'P345');
  const [length] = readValues(movie, 'P2047');
  const minutes = Math.round(
    Number((length as { amount?: string } | undefined)?.amount),
  );
  return {
    wikidataId: movie.id,
    title,
    year,
    genre: pickGenre(names('P136')),
    minutes: minutes > 0 && minutes <= 1000 ? minutes : null,
    imdbId:
      typeof imdbId === 'string' && /^tt\d{7,10}$/.test(imdbId) ? imdbId : null,
    countries: names('P495').map((name) =>
      name === 'United States of America' ? 'United States' : name,
    ),
    directors: names('P57'),
    writers: names('P58'),
    composers: names('P86'),
    cast: readCast(movie)
      .map(({ actor, role }) => ({
        name: nameOf(actor),
        role: (role && (nameOf(role) || (isId(role) ? '' : role))) || null,
      }))
      .filter(({ name }) => name),
  };
}

const isId = (text: string) => /^Q\d+$/.test(text);

const readLabel = ({ labels }: Entity) =>
  labels?.en?.value ?? labels?.mul?.value ?? '';

/** Old values stay on Wikidata with a low rank, so we skip those. */
const readClaims = ({ claims }: Entity, fact: string) =>
  (claims?.[fact] ?? []).filter(({ rank }) => rank !== 'deprecated');

const readValues = (movie: Entity, fact: string) =>
  readClaims(movie, fact).map(({ mainsnak }) => mainsnak.datavalue?.value);

const toId = (value: unknown) =>
  (value as { id?: string } | undefined)?.id ?? '';

const readIds = (movie: Entity, fact: string) => [
  ...new Set(readValues(movie, fact).map(toId).filter(Boolean)),
];

const readPosterFile = (movie: Entity) =>
  readValues(movie, 'P3383')
    .filter((value) => typeof value === 'string')
    .slice(0, 1);

/** The first release. Some movies opened in other countries years later. */
function readYear(movie: Entity) {
  const years = readValues(movie, 'P577')
    .map((value) => /^\+(\d{4})/.exec((value as { time?: string })?.time ?? ''))
    .map((match) => Number(match?.[1]))
    .filter(Boolean);
  return years.length ? Math.min(...years) : null;
}

/** A role is a Wikidata id, or the name of the character. */
function readCast(movie: Entity) {
  const cast = new Map<string, string | undefined>();
  for (const { mainsnak, qualifiers } of readClaims(movie, 'P161')) {
    const actor = toId(mainsnak.datavalue?.value);
    const [character] = qualifiers?.P453 ?? [];
    const [name] = qualifiers?.P4633 ?? [];
    const written = name?.datavalue?.value;
    const role =
      toId(character?.datavalue?.value) ||
      (typeof written === 'string' ? written.slice(0, 100) : undefined);
    if (actor && !cast.has(actor)) cast.set(actor, role);
  }
  return [...cast]
    .slice(0, MOST_ACTORS)
    .map(([actor, role]) => ({ actor, role }));
}
