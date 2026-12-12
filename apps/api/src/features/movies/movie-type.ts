import { Access, type Job } from '../../database/generated/enums.ts';
import { builder } from '../../graphql/builder.ts';
import '../catalog/image-type.ts';
import { decadeOf } from './decades.ts';

export const AccessEnum = builder.enumType(Access, { name: 'Access' });

export const CastMember = builder.objectRef<{
  name: string;
  role: string | null;
}>('CastMember');
CastMember.implement({
  fields: (t) => ({
    name: t.exposeString('name'),
    role: t.exposeString('role', { nullable: true }),
  }),
});

export const Scores = builder.objectRef<{
  rottenTomatoes: number;
  metacritic: number | null;
}>('Scores');
Scores.implement({
  fields: (t) => ({
    rottenTomatoes: t.exposeInt('rottenTomatoes'),
    metacritic: t.exposeInt('metacritic', { nullable: true }),
  }),
});

type ScoreRow = { rottenTomatoes: number | null; metacritic: number | null };

export const toScores = (movie: ScoreRow | null) =>
  // A score of 0 is a score.
  typeof movie?.rottenTomatoes === 'number'
    ? { rottenTomatoes: movie.rottenTomatoes, metacritic: movie.metacritic }
    : null;

builder.prismaObject('Offer', {
  description: 'A service that shows the movie in one country.',
  fields: (t) => ({
    countryCode: t.exposeString('countryCode'),
    access: t.expose('access', { type: AccessEnum }),
    service: t.string({
      select: { service: { select: { name: true } } },
      resolve: ({ service }) => service.name,
    }),
  }),
});

builder.prismaObject('Feature', {
  description: 'How the movie looks when it opens the home page.',
  fields: (t) => ({
    hook: t.exposeString('hook'),
    scene: t.relation('scene'),
    thumbnailSrc: t.exposeString('thumbnailSrc'),
    focus: t.exposeString('focus'),
    focusSmall: t.exposeString('focusSmall'),
  }),
});

// The same selection for every job, so one query loads them all.
const credits = {
  credits: {
    select: { job: true, role: true, person: { select: { name: true } } },
    orderBy: { position: 'asc' },
  },
} as const;

type CreditRow = { job: Job; role: string | null; person: { name: string } };

const withJob = (rows: CreditRow[], job: Job) =>
  rows
    .filter((row) => row.job === job)
    .map(({ role, person }) => ({ name: person.name, role }));

const namesWithJob = (rows: CreditRow[], job: Job) =>
  withJob(rows, job).map(({ name }) => name);

export const Movie = builder.prismaObject('CatalogItem', {
  name: 'Movie',
  fields: (t) => ({
    slug: t.exposeString('slug'),
    title: t.exposeString('title'),
    year: t.exposeInt('year'),
    decade: t.string({
      select: { year: true },
      resolve: ({ year }) => decadeOf(year),
    }),
    overview: t.exposeString('overview'),
    glow: t.exposeString('glow', {
      description: 'A color from the poster, such as `#2f7a5a`.',
    }),
    genre: t.string({
      select: { genre: { select: { name: true } } },
      resolve: ({ genre }) => genre.name,
    }),
    poster: t.relation('cover', {
      // Only drafts can miss it, and drafts never get here.
      nullable: false,
      onNull: 'error',
    }),
    directors: t.stringList({
      select: credits,
      resolve: (item) => namesWithJob(item.credits, 'DIRECTOR'),
    }),
    writers: t.stringList({
      select: credits,
      resolve: (item) => namesWithJob(item.credits, 'WRITER'),
    }),
    composers: t.stringList({
      select: credits,
      resolve: (item) => namesWithJob(item.credits, 'COMPOSER'),
    }),
    cast: t.field({
      type: [CastMember],
      description: 'The leads come first.',
      select: credits,
      resolve: (item) => withJob(item.credits, 'ACTOR'),
    }),
    minutes: t.int({
      nullable: true,
      select: { movie: { select: { minutes: true } } },
      resolve: ({ movie }) => movie?.minutes ?? null,
    }),
    imdbId: t.string({
      nullable: true,
      select: { movie: { select: { imdbId: true } } },
      resolve: ({ movie }) => movie?.imdbId ?? null,
    }),
    trailerId: t.string({
      nullable: true,
      description: 'A YouTube video from an official channel.',
      select: { movie: { select: { trailerId: true } } },
      resolve: ({ movie }) => movie?.trailerId ?? null,
    }),
    countries: t.stringList({
      select: { movie: { select: { countries: true } } },
      resolve: ({ movie }) => movie?.countries ?? [],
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
    services: t.stringList({
      description: 'Every service that shows the movie in any country.',
      select: {
        movie: {
          select: {
            offers: { select: { service: { select: { name: true } } } },
          },
        },
      },
      resolve: ({ movie }) =>
        [...new Set(movie?.offers.map(({ service }) => service.name))].sort(),
    }),
  }),
});
