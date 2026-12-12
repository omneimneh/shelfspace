import { expect, test } from 'vitest';
import { parseCsv } from './csv.ts';
import { readCsvMovies } from './csv-movies.server.ts';
import { csvTemplate } from './csv-template.ts';
import { compareFacts, decideFor, describeFound, type Found } from './found.ts';
import { describeCounts } from './run-import.server.ts';
import { readIds } from './sources.ts';

test('reads quoted cells with commas, quotes, and new lines', () => {
  expect(parseCsv('﻿a,"b, ""c""\nd",\r\n\r\n,e,f')).toEqual([
    ['a', 'b, "c"\nd', ''],
    ['', 'e', 'f'],
  ]);
  expect(parseCsv('')).toEqual([]);
});

test('reads movies from columns in any order', () => {
  const { movies, problems } = readCsvMovies(
    'Year,Title,Genre,Directors,Cast\n1963,Charade,Comedy,A; B,Cary Grant as Peter;C\n,No year,Drama,,',
  );
  expect(movies).toMatchObject([
    {
      title: 'Charade',
      year: 1963,
      directors: ['A', 'B'],
      cast: [{ name: 'Cary Grant', role: 'Peter' }, { name: 'C' }],
    },
  ]);
  expect(problems).toEqual(['Row 3 needs a title, a year, and a genre.']);
});

test('reads every column of the template', () => {
  const { movies, problems } = readCsvMovies(csvTemplate);
  expect(problems).toEqual([]);
  expect(movies).toMatchObject([
    { title: 'Casablanca', imdbId: 'tt0034583', minutes: 102 },
  ]);
  expect(movies[0]?.cast[1]).toEqual({
    name: 'Ingrid Bergman',
    role: 'Ilsa Lund',
  });
  // Only the parts of a poster have no column.
  expect(
    Object.entries(movies[0] ?? {})
      .filter(([, fact]) => !fact || (Array.isArray(fact) && !fact.length))
      .map(([name]) => name),
  ).toEqual(['glow', 'poster']);
});

test('finds ids inside links, each one once', () => {
  expect(
    readIds('https://www.imdb.com/title/tt0053125/ Q223139\ntt0053125 Queen'),
  ).toEqual(['tt0053125', 'Q223139']);
});

const ours = {
  id: '1',
  title: 'Dracula',
  year: 1931,
  directors: ['Tod Browning'],
  countries: ['United States'],
  minutes: 75,
  imdbId: 'tt0021814',
};
const makeFound = (kind?: 'SAME' | 'POSSIBLE' | 'OTHER_VERSION'): Found => ({
  ...ours,
  key: 'Q1102110',
  directors: ['George Melford'],
  minutes: null,
  poster: null,
  match: kind ? { kind, movie: ours } : null,
});

test('only a possible duplicate waits for a decision', () => {
  expect(decideFor(makeFound())).toBe('add');
  expect(decideFor(makeFound('OTHER_VERSION'))).toBe('add');
  expect(decideFor(makeFound('SAME'))).toBe('skip');
  expect(decideFor(makeFound('POSSIBLE'))).toBeUndefined();
  expect(describeFound(makeFound('POSSIBLE'))).toBe(
    '1931. Possible duplicate.',
  );
});

test('marks facts that differ, but not facts that are missing', () => {
  const facts = compareFacts(makeFound(), { kind: 'POSSIBLE', movie: ours });
  expect(
    facts.filter(({ isDifferent }) => isDifferent).map(({ name }) => name),
  ).toEqual(['Directors']);
});

test('says what an import did', () => {
  expect(describeCounts({ add: 1, complete: 0 })).toBe('1 draft added.');
  expect(describeCounts({ add: 0, complete: 1 })).toBe('1 movie completed.');
  expect(describeCounts({ add: 2, complete: 2 })).toBe(
    '2 drafts added. 2 movies completed.',
  );
});
