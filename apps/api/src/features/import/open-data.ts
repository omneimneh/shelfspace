import type { LicenseName } from '../catalog/licenses.ts';

export type OpenPoster = {
  /** A picture that is small enough for us to store. */
  url: string;
  width: number;
  height: number;
  file: string;
  author: string | null;
  source: string;
  license: LicenseName;
};

export type OpenMovie = {
  wikidataId: string;
  title: string;
  year: number;
  genre: string;
  minutes: number | null;
  imdbId: string | null;
  countries: string[];
  directors: string[];
  writers: string[];
  composers: string[];
  cast: { name: string; role: string | null }[];
  poster: OpenPoster | null;
};

/** Movie facts and posters that anyone may use. Tests use an invented one. */
export type OpenData = {
  /** Finds Wikidata ids by words, such as a title or a year. */
  search: (words: string) => Promise<string[]>;
  /** Finds Wikidata ids for a mix of Wikidata and IMDb ids. */
  lookUp: (ids: string[]) => Promise<string[]>;
  /** Leaves out anything that is not a movie with a title and a year. */
  load: (wikidataIds: string[]) => Promise<OpenMovie[]>;
  /** Returns null when the poster is not available anymore. */
  download: (poster: OpenPoster) => Promise<Buffer<ArrayBuffer> | null>;
};
