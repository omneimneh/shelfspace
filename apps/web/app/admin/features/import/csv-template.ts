/** The columns that a file can have, with an example for each. */
const example: Record<string, string> = {
  title: 'Casablanca',
  year: '1942',
  genre: 'Romance',
  synopsis: 'Everyone in Casablanca wants a way out, and Rick owns the bar.',
  minutes: '102',
  directors: 'Michael Curtiz',
  writers: 'Julius J. Epstein; Philip G. Epstein; Howard Koch',
  composers: 'Max Steiner',
  cast: 'Humphrey Bogart as Rick Blaine; Ingrid Bergman as Ilsa Lund',
  countries: 'United States',
  imdb: 'tt0034583',
  trailer: 'MF7JH_54d8c',
};

const toLine = (cells: string[]) => cells.map((cell) => `"${cell}"`).join(',');

/**
 * A file to fill in. The catalog already has its example movie, so the page
 * skips the example when someone leaves it in.
 */
export const csvTemplate = [Object.keys(example), Object.values(example)]
  .map((cells) => `${toLine(cells)}\r\n`)
  .join('');

// Spreadsheets need this mark to read letters such as é.
export const csvTemplateLink = `data:text/csv;charset=utf-8,${encodeURIComponent(`﻿${csvTemplate}`)}`;
