/** Splits CSV text into cells. Quoted cells can hold commas and new lines. */
export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  // Each match is one cell, and the separator after it.
  const cells = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g;
  const clean = text.replace(/^﻿/, '');
  for (const [, quoted, plain = '', end] of clean.matchAll(cells)) {
    row.push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (end === ',') continue;
    if (row.some((cell) => cell.trim())) rows.push(row);
    row = [];
  }
  return rows;
}

/** Reads a table whose first row names its columns, in any order. */
export function readTable(text: string) {
  const [header = [], ...rows] = parseCsv(text);
  const names = header.map((name) => name.trim().toLowerCase());
  return rows.map(
    (cells) =>
      new Map(names.map((name, at) => [name, (cells[at] ?? '').trim()])),
  );
}
