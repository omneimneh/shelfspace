import { badInput } from '../../graphql/bad-input.ts';
import type { Context } from '../../graphql/builder.ts';
import type { Prisma } from '../../database/generated/client.ts';
import { toSearchText } from '../catalog/search-text.ts';
import { toSlug } from '../catalog/slug.ts';
import { toCredit, toCredits } from './create-movie.ts';
import type { CleanMovie } from './movie-input.ts';

/** A warm light for movies without a poster color. */
const DEFAULT_GLOW = '#ffb23e';

/** What a new draft stores. The form and the import both use it. */
export async function toDraft(
  context: Context,
  movie: CleanMovie,
  cover: Prisma.ImageCreateWithoutCoverOfInput | null,
) {
  return {
    ...(await toFacts(context, movie)),
    kind: 'MOVIE' as const,
    slug: await findFreeSlug(context, movie),
    glow: movie.glow ?? DEFAULT_GLOW,
    credits: { create: toPeople(movie) },
    movie: { create: toMovieFacts(movie) },
    ...(cover ? { cover: { create: cover } } : {}),
  };
}

export async function toFacts(
  { database }: Context,
  movie: CleanMovie,
  id?: string,
) {
  const genre = await database.genre.findUnique({
    where: { name: movie.genre },
  });
  if (!genre) throw badInput('Pick a genre from the list.');
  const twin =
    movie.imdbId &&
    (await database.movie.findUnique({
      where: { imdbId: movie.imdbId },
      select: { itemId: true, item: { select: { title: true } } },
    }));
  if (twin && twin.itemId !== id)
    throw badInput(`${twin.item.title} already has this IMDb page.`);
  return {
    title: movie.title,
    year: movie.year,
    overview: movie.overview,
    genre: { connect: { id: genre.id } },
    searchText: toSearchText([
      movie.title,
      ...movie.directors,
      ...movie.cast.map(({ name }) => name),
    ]),
  };
}

export const toMovieFacts = ({
  minutes,
  imdbId,
  trailerId,
  countries,
}: CleanMovie) => ({
  minutes,
  imdbId,
  trailerId,
  countries,
});

/** A person has each job once, so a name that repeats counts once. */
export const toPeople = (movie: CleanMovie) => [
  ...toCredits('DIRECTOR', unique(movie.directors)),
  ...toCredits('WRITER', unique(movie.writers)),
  ...toCredits('COMPOSER', unique(movie.composers)),
  ...[
    ...new Map(
      movie.cast.toReversed().map((part) => [part.name, part]),
    ).values(),
  ]
    .toReversed()
    .map(({ name, role }, position) => ({
      ...toCredit('ACTOR', name, position),
      role,
    })),
];

const unique = (names: string[]) => [...new Set(names)];

/** Keeps addresses short. Two movies with one title get the year, or a number. */
async function findFreeSlug(
  { database }: Context,
  { title, year }: CleanMovie,
) {
  const base = toSlug(title) || 'movie';
  const taken = await database.catalogItem.findMany({
    where: { kind: 'MOVIE', slug: { startsWith: base } },
    select: { slug: true },
  });
  const slugs = new Set(taken.map(({ slug }) => slug));
  const choices = [base, `${base}-${year}`];
  for (let count = 2; count <= slugs.size + 2; count++)
    choices.push(`${base}-${year}-${count}`);
  return choices.find((slug) => !slugs.has(slug)) ?? base;
}
