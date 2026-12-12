import type { Database } from '../../database/database.ts';
import type { Access, Job } from '../../database/generated/enums.ts';
import { toSearchText } from '../catalog/search-text.ts';
import { toSlug } from '../catalog/slug.ts';

export type ImageInput = {
  src: string;
  width: number;
  height: number;
  file: string;
  author?: string;
  source: string;
  license?: { name: string; url: string };
};

export type MovieInput = {
  slug: string;
  title: string;
  year: number;
  genre: string;
  glow: string;
  overview: string;
  minutes?: number;
  imdbId: string;
  trailerId?: string;
  countries: string[];
  directors: string[];
  writers: string[];
  composers: string[];
  cast: { name: string; role?: string }[];
  rottenTomatoes?: number;
  metacritic?: number;
  cover: ImageInput;
  offers: { service: string; countryCode: string; access: Access }[];
  feature?: {
    position: number;
    hook: string;
    focus: string;
    focusSmall: string;
    thumbnailSrc: string;
    scene: ImageInput;
  };
};

/** Adds a published movie, with the people, genre, and services it needs. */
export function createMovie(database: Database, movie: MovieInput) {
  const { directors, writers, composers, cast, offers, feature } = movie;
  return database.catalogItem.create({
    data: {
      kind: 'MOVIE',
      status: 'PUBLISHED',
      slug: movie.slug,
      title: movie.title,
      year: movie.year,
      overview: movie.overview,
      glow: movie.glow,
      searchText: toSearchText([
        movie.title,
        ...directors,
        ...cast.map(({ name }) => name),
      ]),
      genre: { connectOrCreate: byName(movie.genre) },
      cover: { create: toImage(movie.cover) },
      credits: {
        create: [
          ...toCredits('DIRECTOR', directors),
          ...toCredits('WRITER', writers),
          ...toCredits('COMPOSER', composers),
          ...cast.map(({ name, role }, position) => ({
            ...toCredit('ACTOR', name, position),
            role: role ?? null,
          })),
        ],
      },
      movie: {
        create: {
          minutes: movie.minutes ?? null,
          imdbId: movie.imdbId,
          trailerId: movie.trailerId ?? null,
          countries: movie.countries,
          rottenTomatoes: movie.rottenTomatoes ?? null,
          metacritic: movie.metacritic ?? null,
          offers: {
            create: offers.map(({ service, ...offer }) => ({
              ...offer,
              service: { connectOrCreate: byName(service) },
            })),
          },
          ...(feature
            ? {
                feature: {
                  create: {
                    ...feature,
                    scene: { create: toImage(feature.scene) },
                  },
                },
              }
            : {}),
        },
      },
    },
  });
}

function byName(name: string) {
  return { where: { name }, create: { name, slug: toSlug(name) } };
}

function toImage({ license, author, ...image }: ImageInput) {
  return {
    ...image,
    author: author ?? null,
    licenseName: license?.name ?? null,
    licenseUrl: license?.url ?? null,
  };
}

export function toCredits(job: Job, names: string[]) {
  return names.map((name, position) => toCredit(job, name, position));
}

export function toCredit(job: Job, name: string, position: number) {
  return {
    job,
    position,
    person: { connectOrCreate: { where: { name }, create: { name } } },
  };
}
