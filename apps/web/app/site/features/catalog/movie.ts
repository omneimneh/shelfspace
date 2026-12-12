export type ImageCredit = {
  /** The name of the work at its source. */
  file: string;
  author?: string;
  source: string;
  /** `null` means public domain in the United States. */
  license: { name: string; url: string } | null;
};

export type Movie = {
  slug: string;
  title: string;
  year: number;
  director: string;
  genre: string;
  /** A color from the poster. It only appears as light. */
  glow: string;
  poster: { src: string; width: number; height: number; credit: ImageCredit };
  services: string[];
  scores?: { rottenTomatoes: number; metacritic?: number };
};

export type MovieDetails = {
  overview: string;
  minutes?: number;
  writers: string[];
  composers: string[];
  countries: string[];
  /** The leads come first. */
  cast: { name: string; role?: string }[];
  imdbId: string;
  trailerId?: string;
};

export type FeaturedMovie = {
  slug: string;
  hook: string;
  scene: {
    src: string;
    thumbnail: string;
    focus: string;
    focusSmall: string;
    credit: ImageCredit;
  };
};
