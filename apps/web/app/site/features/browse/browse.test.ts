import { expect, test } from 'vitest';
import { listMovies } from '../catalog/catalog.server.ts';
import { browseMovies } from './browse.server.ts';
import { describeSelection } from './describe.ts';

const browse = (query: string, showScores = true) =>
  browseMovies(listMovies(showScores), new URLSearchParams(query), showScores);
const titles = (query: string) =>
  browse(query).movies.map(({ title }) => title);

test('combines filters from the address', () => {
  expect(titles('genre=thriller&decade=1950s&sort=title')).toEqual([
    'North by Northwest',
    'Vertigo',
  ]);
});

test('ignores empty and unknown filters', () => {
  const everything = browse('').count;
  expect(browse('genre=&decade=&q=').count).toBe(everything);
  expect(browse('genre=nope&sort=nope&page=-3').count).toBe(everything);
});

test('searches titles, directors, and cast, without accents or case', () => {
  expect(titles('q=RUNARSSON')).toEqual(['Volcano']);
  expect(titles('q=audrey+hepburn')).toEqual(['Charade']);
  expect(titles("q=it's+wonderful")).toEqual(["It's a Wonderful Life"]);
});

test('finds nothing for words it cannot match', () => {
  expect(browse('q=zzz').count).toBe(0);
  expect(browse('q=%21%21').count).toBe(0);
});

test('never sorts by or sends critic scores when they are off', () => {
  expect(browse('').sort).toBe('critics');
  const hidden = browse('sort=critics', false);
  expect(hidden.sort).toBe('newest');
  expect(hidden.movies[0]?.title).toBe('Sew Torn');
  expect(JSON.stringify(hidden)).not.toMatch(/rottenTomatoes|critic/i);
});

test('adds one page at a time until the end', () => {
  const first = browse('');
  expect(first.movies).toHaveLength(24);
  expect(first.nextPage).toBe(2);
  const all = browse('page=2');
  expect(all.movies).toHaveLength(all.count);
  expect(all.nextPage).toBeNull();
});

test('describes the selection', () => {
  expect(describeSelection({})).toBe('All movies');
  expect(
    describeSelection({ genre: 'War', decade: '1940s', service: 'MUBI' }),
  ).toBe('War movies from the 1940s on MUBI');
  expect(describeSelection({ words: 'grant' })).toBe('Movies matching “grant”');
});
