import type { Prisma } from '../../database/generated/client.ts';
import type { PublishStatus } from '../../database/generated/enums.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder, type Context } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import { requirePermission } from '../accounts/access.ts';
import { licenses } from '../catalog/licenses.ts';
import { IMAGE_PATH } from '../images/image-routes.ts';
import { isImageName } from '../images/image-store.ts';
import { removeUpload, withKeptImage } from '../images/keep-image.ts';
import { readImage } from '../images/read-size.ts';
import { AdminMovie, findGaps, readyDrafts } from './admin-movie-type.ts';
import { toDraft, toFacts, toMovieFacts, toPeople } from './movie-facts.ts';
import { type CleanMovie, MovieInputType, readMovie } from './movie-input.ts';

const gapNames = { SYNOPSIS: 'a synopsis', POSTER: 'a poster' };

builder.mutationFields((t) => ({
  createMovie: t.prismaField({
    type: AdminMovie,
    description: 'Adds a draft.',
    args: { movie: t.arg({ type: MovieInputType, required: true }) },
    resolve: async (query, _root, args, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      const movie = readMovie(args.movie);
      const cover = await toCover(context, movie, null);
      const data = await toDraft(context, movie, cover);
      return withKeptImage(context, cover?.src, (database) =>
        database.catalogItem.create({ ...query, data }),
      );
    },
  }),
  updateMovie: t.prismaField({
    type: AdminMovie,
    description:
      'Changing a published movie also needs the permission to publish.',
    args: {
      id: t.arg.id({ required: true }),
      movie: t.arg({ type: MovieInputType, required: true }),
    },
    resolve: async (query, _root, { id, ...args }, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      const old = await findMovie(context, id);
      const isLive = old.status === 'PUBLISHED';
      if (isLive) await requirePermission(context, 'PUBLISH_MOVIES');
      const movie = readMovie(args.movie);
      if (isLive)
        refuseGaps({ overview: movie.overview, coverId: old.coverId });
      const facts = await toFacts(context, movie, id);
      const cover = await toCover(context, movie, old.cover);
      const isNew = cover?.src !== old.cover?.src;
      const save = (database: Prisma.TransactionClient) =>
        database.catalogItem.update({
          ...query,
          where: { id },
          data: {
            ...facts,
            ...(movie.glow ? { glow: movie.glow } : {}),
            credits: { deleteMany: {}, create: toPeople(movie) },
            movie: { update: toMovieFacts(movie) },
            ...(cover
              ? { cover: { upsert: { create: cover, update: cover } } }
              : {}),
          },
        });
      const saved = await withKeptImage(
        context,
        isNew ? cover?.src : undefined,
        save,
      );
      if (cover && old.cover && isNew)
        await removeUpload(context, old.cover.src);
      return saved;
    },
  }),
  publishMovie: t.prismaField({
    type: AdminMovie,
    args: { id: t.arg.id({ required: true }) },
    resolve: async (query, _root, { id }, context) => {
      await requirePermission(context, 'PUBLISH_MOVIES');
      refuseGaps(await findMovie(context, id));
      return setStatus(context, query, id, 'PUBLISHED');
    },
  }),
  unpublishMovie: t.prismaField({
    type: AdminMovie,
    args: { id: t.arg.id({ required: true }) },
    resolve: async (query, _root, { id }, context) => {
      await requirePermission(context, 'PUBLISH_MOVIES');
      await findMovie(context, id);
      return setStatus(context, query, id, 'DRAFT');
    },
  }),
  publishReadyMovies: t.int({
    description: 'Publishes every draft without gaps. Returns how many.',
    resolve: async (_root, _args, context) => {
      await requirePermission(context, 'PUBLISH_MOVIES');
      const { count } = await context.database.catalogItem.updateMany({
        where: readyDrafts,
        data: { status: 'PUBLISHED' },
      });
      return count;
    },
  }),
  deleteMovie: t.id({
    description: 'Deletes the movie and its images for good.',
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, { id }, context) => {
      await requirePermission(context, 'DELETE_MOVIES');
      const { cover, movie } = await findMovie(context, id);
      const images = [cover, movie?.feature?.scene ?? null].filter(
        (image) => image !== null,
      );
      await context.database.$transaction([
        context.database.catalogItem.delete({ where: { id } }),
        context.database.image.deleteMany({
          where: { id: { in: images.map((image) => image.id) } },
        }),
      ]);
      for (const { src } of images) await removeUpload(context, src);
      return id;
    },
  }),
}));

export async function findMovie({ database }: Context, id: string) {
  const movie =
    isId(id) &&
    (await database.catalogItem.findFirst({
      where: { id, kind: 'MOVIE' },
      include: {
        cover: true,
        movie: { include: { feature: { include: { scene: true } } } },
      },
    }));
  if (!movie) throw badInput('This movie does not exist anymore.');
  return movie;
}

function refuseGaps(facts: Parameters<typeof findGaps>[0]) {
  const gaps = findGaps(facts).map((gap) => gapNames[gap]);
  if (gaps.length) throw badInput(`Visitors need ${gaps.join(' and ')} first.`);
}

function setStatus(
  { database }: Context,
  query: object,
  id: string,
  status: PublishStatus,
) {
  return database.catalogItem.update({
    ...query,
    where: { id },
    data: { status },
  });
}

/** Returns null when the movie keeps the poster that it has, or has none. */
async function toCover(
  { database, images }: Context,
  { poster }: CleanMovie,
  old: { src: string; width: number; height: number } | null,
): Promise<Prisma.ImageCreateWithoutCoverOfInput | null> {
  if (!poster) return null;
  const { upload, file, author, source, license } = poster;
  const bytes =
    upload && isImageName(upload) ? await images.read(upload) : null;
  const facts = bytes && readImage(bytes);
  const size = facts
    ? { src: IMAGE_PATH + upload, width: facts.width, height: facts.height }
    : old && { src: old.src, width: old.width, height: old.height };
  // The store deletes a new image when nobody saves it for a day or two.
  if (upload && !facts) throw badInput('Choose the poster again.');
  if (!size) throw badInput('Choose a poster image first.');
  // Two movies with one file would lose it together.
  const isShared =
    upload && (await database.image.findFirst({ where: { src: size.src } }));
  if (isShared) throw badInput('Choose the poster again.');
  return {
    ...size,
    file,
    author,
    source,
    licenseName: licenses[license]?.name ?? null,
    licenseUrl: licenses[license]?.url ?? null,
  };
}
