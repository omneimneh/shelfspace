import { badInput } from '../../graphql/bad-input.ts';
import { builder, type Context } from '../../graphql/builder.ts';
import { isId } from '../../graphql/is-id.ts';
import { requireViewer } from '../accounts/access.ts';
import { ViewerType } from '../accounts/viewer-query.ts';
import { publishedMovies } from '../catalog/published.ts';
import { Movie } from '../movies/movie-type.ts';
import { toPage } from './list-page.ts';

const LONGEST_NAME = 60;
const MOST_LISTS = 50;
const MOST_MOVIES = 1000;

const CustomList = builder.prismaObject('CustomList', {
  description: 'A list that the member made. Only they can see it.',
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    movieCount: t.int({
      resolve: ({ id }, _args, { database }) =>
        database.customListEntry.count({
          where: { listId: id, item: publishedMovies },
        }),
    }),
    movies: t.prismaField({
      type: [Movie],
      description: 'The newest entry comes first.',
      args: {
        limit: t.arg.int({ required: true, defaultValue: 24 }),
        offset: t.arg.int({ required: true, defaultValue: 0 }),
      },
      complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
      resolve: async (query, { id }, page, { database }) => {
        const entries = await database.customListEntry.findMany({
          where: { listId: id, item: publishedMovies },
          orderBy: [{ addedAt: 'desc' }, { itemId: 'asc' }],
          select: { item: query },
          ...toPage(page),
        });
        return entries.map(({ item }) => item);
      },
    }),
  }),
});

// Lists are private, so they are only reachable from the member who owns them.
builder.objectFields(ViewerType, (t) => ({
  customLists: t.prismaField({
    type: [CustomList],
    description: 'In the order of their names.',
    resolve: (query, { id }, _args, { database }) =>
      database.customList.findMany({
        ...query,
        where: { userId: id },
        orderBy: { name: 'asc' },
      }),
  }),
  customList: t.prismaField({
    type: CustomList,
    nullable: true,
    args: { id: t.arg.id({ required: true }) },
    resolve: (query, viewer, { id }, { database }) =>
      isId(id)
        ? database.customList.findFirst({
            ...query,
            where: { id, userId: viewer.id },
          })
        : null,
  }),
  customListsWith: t.idList({
    description: 'The ids of the lists that hold this movie.',
    args: { slug: t.arg.string({ required: true }) },
    resolve: async ({ id }, { slug }, { database }) => {
      const entries = await database.customListEntry.findMany({
        where: {
          list: { userId: id },
          item: { ...publishedMovies, slug },
        },
        select: { listId: true },
      });
      return entries.map(({ listId }) => listId);
    },
  }),
}));

builder.mutationFields((t) => ({
  createCustomList: t.prismaField({
    type: CustomList,
    args: {
      name: t.arg.string({ required: true }),
      slug: t.arg.string({ description: 'The first movie on the list.' }),
    },
    resolve: async (query, _root, { name, slug }, context) => {
      const { id: userId } = await requireViewer(context);
      const { database } = context;
      const lists = await database.customList.count({ where: { userId } });
      if (lists >= MOST_LISTS)
        throw badInput(`You can have up to ${MOST_LISTS} lists.`);
      const itemId = slug ? await findMovie(context, slug) : null;
      return database.customList.create({
        ...query,
        data: {
          userId,
          name: await readName(context, userId, name),
          ...(itemId ? { entries: { create: { itemId } } } : {}),
        },
      });
    },
  }),
  renameCustomList: t.prismaField({
    type: CustomList,
    args: {
      id: t.arg.id({ required: true }),
      name: t.arg.string({ required: true }),
    },
    resolve: async (query, _root, { id, name }, context) => {
      const userId = await requireOwner(context, id);
      return context.database.customList.update({
        ...query,
        where: { id },
        data: { name: await readName(context, userId, name, id) },
      });
    },
  }),
  deleteCustomList: t.id({
    description: 'The movies on it stay on other lists. Returns its id.',
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, { id }, context) => {
      await requireOwner(context, id);
      await context.database.customList.deleteMany({ where: { id } });
      return id;
    },
  }),
  putOnCustomList: t.boolean({
    description: 'Adds a movie, or takes it off. Returns whether it is on now.',
    args: {
      id: t.arg.id({ required: true }),
      slug: t.arg.string({ required: true }),
      isOn: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, { id, slug, isOn }, context) => {
      await requireOwner(context, id);
      const { customListEntry } = context.database;
      const entry = { listId: id, itemId: await findMovie(context, slug) };
      if (!isOn) {
        await customListEntry.deleteMany({ where: entry });
        return false;
      }
      const size = await customListEntry.count({ where: { listId: id } });
      if (size >= MOST_MOVIES)
        throw badInput(`A list can have up to ${MOST_MOVIES} movies.`);
      await customListEntry.upsert({
        where: { listId_itemId: entry },
        create: entry,
        update: {},
      });
      return true;
    },
  }),
}));

/** Answers the same for an unknown list and for the list of someone else. */
async function requireOwner(context: Context, id: string) {
  const { id: userId } = await requireViewer(context);
  const list =
    isId(id) &&
    (await context.database.customList.findFirst({
      where: { id, userId },
      select: { id: true },
    }));
  if (!list) throw badInput('This list does not exist anymore.');
  return userId;
}

async function findMovie({ database }: Context, slug: string) {
  const item = await database.catalogItem.findFirst({
    where: { ...publishedMovies, slug },
    select: { id: true },
  });
  if (!item) throw badInput('We do not have this movie.');
  return item.id;
}

async function readName(
  { database }: Context,
  userId: string,
  text: string,
  id?: string,
) {
  const name = text.trim().replace(/\s+/g, ' ');
  if (!name) throw badInput('Enter a name for the list.');
  if (name.length > LONGEST_NAME)
    throw badInput(`Use ${LONGEST_NAME} characters or fewer for the name.`);
  const namesake = await database.customList.findFirst({
    where: {
      userId,
      name: { equals: name, mode: 'insensitive' },
      ...(id ? { NOT: { id } } : {}),
    },
  });
  if (namesake) throw badInput('You already have a list with this name.');
  return name;
}
