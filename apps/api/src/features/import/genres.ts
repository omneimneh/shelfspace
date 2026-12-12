/** Wikidata gives many genres. The first match here says the most. */
const genres: [name: string, words: RegExp][] = [
  ['Documentary', /documentary/],
  ['Animation', /animat|cartoon/],
  ['Film noir', /noir/],
  ['Western', /western/],
  ['Horror', /horror|vampire|monster|zombie/],
  ['Science fiction', /science fiction|sci-fi/],
  ['Musical', /musical/],
  ['War', /\bwar\b|anti-war/],
  ['Crime', /crime|gangster|heist/],
  ['Comedy', /comedy|slapstick|parody|satir/],
  ['Mystery', /mystery|detective/],
  ['Thriller', /thriller|spy|suspense/],
  ['Fantasy', /fantasy|fairy/],
  ['Adventure', /adventure|swashbuckler|pirate/],
  ['Action', /action|martial/],
  ['Romance', /roman(ce|tic)|love/],
  ['Historical', /histor|epic|period|biograph|costume|peplum/],
];

export const pickGenre = (labels: string[]) => {
  const text = labels.join(', ').toLowerCase();
  return genres.find(([, words]) => words.test(text))?.[0] ?? 'Drama';
};
