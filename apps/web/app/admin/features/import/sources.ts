export const sources = [
  {
    id: 'search',
    name: 'Search Wikidata',
    detail: 'Open facts that anyone may use. Best for a few movies.',
  },
  {
    id: 'ids',
    name: 'Paste IDs',
    detail: 'Wikidata or IMDb ids. We read the facts from Wikidata only.',
  },
  {
    id: 'csv',
    name: 'CSV file',
    detail: 'Your own list. You must have the rights to its content.',
  },
] as const;

export type SourceId = (typeof sources)[number]['id'];

export const readSource = (id: string | null): SourceId =>
  sources.find((source) => source.id === id)?.id ?? 'search';

/** Finds the ids in a text. They can stand inside links. */
export const readIds = (text: string) => [
  ...new Set(text.match(/\b(Q\d+|tt\d+)\b/g) ?? []),
];
