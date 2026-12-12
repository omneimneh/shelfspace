import { afterEach, expect, test, vi } from 'vitest';
import { readLicense } from './commons-posters.ts';
import { pickGenre } from './genres.ts';
import { type Entity, readFacts } from './wikidata-movies.ts';
import { createWikimediaApi } from './wikimedia-api.ts';

afterEach(() => vi.unstubAllGlobals());

const claim = (value: unknown, qualifiers = {}, rank = 'normal') => ({
  rank,
  mainsnak: { datavalue: { value } },
  qualifiers,
});
const movie: Entity = {
  id: 'Q1',
  labels: { mul: { value: 'Charade' } },
  claims: {
    P57: [claim({ id: 'Q10' })],
    P136: [claim({ id: 'Q20' })],
    P161: [
      claim({ id: 'Q11' }, { P453: [{ datavalue: { value: { id: 'Q12' } } }] }),
      claim({ id: 'Q13' }, { P4633: [{ datavalue: { value: 'Tex' } }] }),
      claim({ id: 'Q14' }, {}, 'deprecated'),
    ],
    P345: [claim('tt0056923')],
    P577: [
      claim({ time: '+1964-01-01T00:00:00Z' }),
      claim({ time: '+1963-12-05T00:00:00Z' }),
    ],
    P2047: [claim({ amount: '+113' })],
  },
};
const names: Record<string, string> = {
  Q10: 'Stanley Donen',
  Q11: 'Cary Grant',
  Q12: 'Peter Joshua',
  Q13: 'James Coburn',
  Q14: 'Wrong Person',
  Q20: 'romantic comedy film',
};

test('reads the facts of a movie', () => {
  expect(readFacts(movie, (id) => names[id] ?? '')).toMatchObject({
    title: 'Charade',
    year: 1963,
    genre: 'Comedy',
    minutes: 113,
    imdbId: 'tt0056923',
    directors: ['Stanley Donen'],
    cast: [
      { name: 'Cary Grant', role: 'Peter Joshua' },
      { name: 'James Coburn', role: 'Tex' },
    ],
  });
});

test('skips things that are not movies', () => {
  const { P57: _director, ...claims } = movie.claims ?? {};
  expect(readFacts({ ...movie, claims }, () => '')).toBeNull();
  expect(readFacts({ id: 'Q2' }, () => '')).toBeNull();
});

test.each([
  ['pd', 'PUBLIC_DOMAIN'],
  ['cc-by-sa-4.0', 'CC_BY_SA_4'],
  ['cc-by-nc-4.0', null],
  ['fair use', null],
  ['', null],
])('reads the license %j as %s', (code, license) => {
  expect(readLicense(code)).toBe(license);
});

test('picks the genre that says the most', () => {
  expect(pickGenre(['drama film', 'film noir'])).toBe('Film noir');
  expect(pickGenre([])).toBe('Drama');
});

test('sends one request at a time, and waits when asked', async () => {
  let open = 0;
  let most = 0;
  const statuses = [429, 200, 200];
  const send = vi.fn(async () => {
    most = Math.max(most, ++open);
    await new Promise((resolve) => setTimeout(resolve, 5));
    open--;
    return new Response('{}', {
      status: statuses.shift() ?? 200,
      headers: { 'retry-after': '0' },
    });
  });
  vi.stubGlobal('fetch', send);
  const api = createWikimediaApi('Test/1.0', 0);
  const ask = () => api.ask('www.wikidata.org', { action: 'query' });
  await Promise.all([ask(), ask()]);
  expect(most).toBe(1);
  expect(send).toHaveBeenCalledTimes(3);
});
