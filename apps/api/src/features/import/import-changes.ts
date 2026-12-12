import type { Job } from '../../database/generated/enums.ts';
import { randomUUID } from 'node:crypto';
import type { Prisma } from '../../database/generated/client.ts';
import { toSearchText } from '../catalog/search-text.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder, type Context } from '../../graphql/builder.ts';
import { requirePermission } from '../accounts/access.ts';
import { licenses } from '../catalog/licenses.ts';
import { toSlug } from '../catalog/slug.ts';
import { IMAGE_PATH } from '../images/image-routes.ts';
import { withKeptImage } from '../images/keep-image.ts';
import { readImage } from '../images/read-size.ts';
import { AdminMovie } from '../movies/admin-movie-type.ts';
import { findMovie } from '../movies/movie-changes.ts';
import { toDraft, toPeople } from '../movies/movie-facts.ts';
import type { CleanMovie } from '../movies/movie-input.ts';
import type { OpenMovie, OpenPoster } from './open-data.ts';

/** Each movie needs a download, so one request stays short. */
const MOST_AT_ONCE = 5;
const LARGEST_POSTER = 2_000_000;

builder.mutationFields((t) => ({
  importMovies: t.prismaField({
    type: [AdminMovie],
    description: 'Adds movies from Wikidata as drafts, with a free poster.',
    args: { wikidataIds: t.arg.stringList({ required: true }) },
    resolve: async (query, _root, { wikidataIds }, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      if (wikidataIds.length > MOST_AT_ONCE)
        throw badInput(`Import up to ${MOST_AT_ONCE} movies at a time.`);
      const added: string[] = [];
      for (const movie of await loadMovies(context, wikidataIds))
        added.push(await importMovie(context, movie));
      return context.database.catalogItem.findMany({
        ...query,
        where: { id: { in: added } },
      });
    },
  }),
  completeMovie: t.prismaField({
    type: AdminMovie,
    description:
      'Fills in what a movie misses with facts from Wikidata. It never changes a fact.',
    args: {
      id: t.arg.id({ required: true }),
      wikidataId: t.arg.string({ required: true }),
    },
    resolve: async (query, _root, { id, wikidataId }, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      const old = await findMovie(context, id);
      if (old.status === 'PUBLISHED')
        await requirePermission(context, 'PUBLISH_MOVIES');
      const [found] = await loadMovies(context, [wikidataId]);
      if (!found) throw badInput('Wikidata has no movie with this id.');
      const { database } = context;
      const credits = await database.credit.findMany({
        where: { itemId: id },
        select: { job: true, person: { select: { name: true } } },
        orderBy: { position: 'asc' },
      });
      const jobs = new Set(credits.map(({ job }) => job));
      const namesOf = (job: Job, names: string[]) =>
        jobs.has(job)
          ? credits
              .filter((credit) => credit.job === job)
              .map(({ person }) => person.name)
          : names;
      const isTaken =
        found.imdbId &&
        (await database.movie.findUnique({ where: { imdbId: found.imdbId } }));
      const cover = old.coverId
        ? null
        : await storePoster(context, found.poster);
      const save = (transaction: Prisma.TransactionClient) =>
        transaction.catalogItem.update({
          ...query,
          where: { id },
          data: {
            searchText: toSearchText([
              old.title,
              ...namesOf('DIRECTOR', found.directors),
              ...namesOf(
                'ACTOR',
                found.cast.map(({ name }) => name),
              ),
            ]),
            credits: {
              create: toPeople(toMovie(found)).filter(
                ({ job }) => !jobs.has(job),
              ),
            },
            movie: {
              update: {
                minutes: old.movie?.minutes ?? found.minutes,
                ...(old.movie?.imdbId || isTaken
                  ? {}
                  : { imdbId: found.imdbId }),
                ...(old.movie?.countries.length
                  ? {}
                  : { countries: found.countries }),
              },
            },
            ...(cover ? { cover: { create: cover } } : {}),
          },
        });
      return withKeptImage(context, cover?.src, save);
    },
  }),
}));

async function loadMovies({ openData }: Context, ids: string[]) {
  const wrong = ids.some((id) => !/^Q\d{1,12}$/.test(id));
  if (wrong) throw badInput('This is not a Wikidata id.');
  return openData.load([...new Set(ids)]);
}

async function importMovie(context: Context, found: OpenMovie) {
  const { database } = context;
  const name = found.genre;
  // The name comes from our own list, so a new genre is never a typo.
  await database.genre.upsert({
    where: { name },
    create: { name, slug: toSlug(name) },
    update: {},
  });
  // This refuses a movie that we have, before the download.
  const draft = await toDraft(context, toMovie(found), null);
  const cover = await storePoster(context, found.poster);
  const { id } = await withKeptImage(context, cover?.src, (transaction) =>
    transaction.catalogItem.create({
      data: { ...draft, ...(cover ? { cover: { create: cover } } : {}) },
    }),
  );
  return id;
}

const toMovie = ({ poster: _poster, ...facts }: OpenMovie): CleanMovie => ({
  ...facts,
  overview: '',
  trailerId: null,
  glow: undefined,
  poster: null,
});

/** A draft can wait for its poster, so a failed download is not an error. */
async function storePoster(context: Context, poster: OpenPoster | null) {
  const bytes = poster && (await context.openData.download(poster));
  const facts = bytes && readImage(bytes);
  if (!facts || bytes.length > LARGEST_POSTER) return null;
  const name = `${randomUUID()}.${facts.type}`;
  await context.images.save(name, bytes);
  return {
    src: IMAGE_PATH + name,
    width: facts.width,
    height: facts.height,
    file: poster.file,
    author: poster.author,
    source: poster.source,
    licenseName: licenses[poster.license]?.name ?? null,
    licenseUrl: licenses[poster.license]?.url ?? null,
  };
}
