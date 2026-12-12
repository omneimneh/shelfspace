import type { Prisma } from '../../database/generated/client.ts';
import { type Job, PublishStatus } from '../../database/generated/enums.ts';
import { builder } from '../../graphql/builder.ts';
import {
  findLicense,
  licenseNames,
  type LicenseName,
} from '../catalog/licenses.ts';
import { CastMember, Scores, toScores } from './movie-type.ts';

export const PublishStatusType = builder.enumType(PublishStatus, {
  name: 'PublishStatus',
});

export const PosterLicense = builder.enumType('PosterLicense', {
  values: licenseNames,
});

const gaps = ['SYNOPSIS', 'POSTER'] as const;
type Gap = (typeof gaps)[number];
const MovieGap = builder.enumType('MovieGap', { values: gaps });

type Facts = { overview: string; coverId: string | null };

/** What a draft still needs before visitors can see it. */
export function findGaps({ overview, coverId }: Facts): Gap[] {
  return gaps.filter((gap) => (gap === 'POSTER' ? !coverId : !overview));
}

/** Drafts that have everything they need. It must match `findGaps`. */
export const readyDrafts = {
  kind: 'MOVIE',
  status: 'DRAFT',
  overview: { not: '' },
  coverId: { not: null },
} satisfies Prisma.CatalogItemWhereInput;

const AdminPoster = builder.prismaObject('Image', {
  variant: 'AdminPoster',
  fields: (t) => ({
    src: t.exposeString('src'),
    width: t.exposeInt('width'),
    height: t.exposeInt('height'),
    file: t.exposeString('file'),
    author: t.exposeString('author', { nullable: true }),
    source: t.exposeString('source'),
    license: t.field({
      type: PosterLicense,
      nullable: true,
      description: 'Empty when the license is not one that we offer.',
      select: { licenseName: true },
      resolve: ({ licenseName }): LicenseName | null =>
        findLicense(licenseName),
    }),
  }),
});

const people = {
  credits: {
    select: { job: true, role: true, person: { select: { name: true } } },
    orderBy: { position: 'asc' },
  },
} as const;

type Row = { job: Job; role: string | null; person: { name: string } };
const withJob = (rows: Row[], job: Job) =>
  rows
    .filter((row) => row.job === job)
    .map(({ role, person }) => ({ name: person.name, role }));
const namesWithJob = (rows: Row[], job: Job) =>
  withJob(rows, job).map(({ name }) => name);

const movie = {
  movie: {
    select: { minutes: true, imdbId: true, trailerId: true, countries: true },
  },
} as const;

export const AdminMovie = builder.prismaObject('CatalogItem', {
  variant: 'AdminMovie',
  description: 'A movie as editors see it. It can be a draft with gaps.',
  fields: (t) => ({
    id: t.exposeID('id'),
    slug: t.exposeString('slug'),
    title: t.exposeString('title'),
    year: t.exposeInt('year'),
    overview: t.exposeString('overview'),
    glow: t.exposeString('glow'),
    status: t.expose('status', { type: PublishStatusType }),
    gaps: t.field({
      type: [MovieGap],
      select: { overview: true, coverId: true },
      resolve: findGaps,
    }),
    genre: t.string({
      select: { genre: { select: { name: true } } },
      resolve: ({ genre }) => genre.name,
    }),
    poster: t.relation('cover', { type: AdminPoster, nullable: true }),
    directors: t.stringList({
      select: people,
      resolve: ({ credits }) => namesWithJob(credits, 'DIRECTOR'),
    }),
    writers: t.stringList({
      select: people,
      resolve: ({ credits }) => namesWithJob(credits, 'WRITER'),
    }),
    composers: t.stringList({
      select: people,
      resolve: ({ credits }) => namesWithJob(credits, 'COMPOSER'),
    }),
    cast: t.field({
      type: [CastMember],
      select: people,
      resolve: ({ credits }) => withJob(credits, 'ACTOR'),
    }),
    minutes: t.int({
      nullable: true,
      select: movie,
      resolve: ({ movie }) => movie?.minutes ?? null,
    }),
    imdbId: t.string({
      nullable: true,
      select: movie,
      resolve: ({ movie }) => movie?.imdbId ?? null,
    }),
    trailerId: t.string({
      nullable: true,
      select: movie,
      resolve: ({ movie }) => movie?.trailerId ?? null,
    }),
    scores: t.field({
      type: Scores,
      nullable: true,
      description: 'Empty unless SHOW_CRITIC_SCORES is on.',
      select: {
        movie: { select: { rottenTomatoes: true, metacritic: true } },
      },
      resolve: ({ movie }, _args, { showCriticScores }) =>
        showCriticScores ? toScores(movie) : null,
    }),
    countries: t.stringList({
      select: movie,
      resolve: ({ movie }) => movie?.countries ?? [],
    }),
  }),
});
