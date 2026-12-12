import type { Prisma } from '../../database/generated/client.ts';
import { List } from '../../database/generated/enums.ts';
import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { requireViewer } from '../accounts/access.ts';
import { ViewerType } from '../accounts/viewer-query.ts';
import { publishedMovies } from '../catalog/published.ts';
import { Movie } from '../movies/movie-type.ts';
import { toPage } from './list-page.ts';

const MOST_SLUGS = 100;

const ListType = builder.enumType(List, { name: 'List' });

const ListedMovie = builder.prismaObject('ListEntry', {
  name: 'ListedMovie',
  description: "A movie on the member's own list.",
  fields: (t) => ({
    list: t.expose('list', { type: ListType }),
    movie: t.relation('item', { type: Movie }),
  }),
});

const ListPage = builder.objectRef<{
  where: Prisma.ListEntryWhereInput;
  skip: number;
  take: number;
}>('ListPage');
ListPage.implement({
  fields: (t) => ({
    totalCount: t.int({
      resolve: ({ where }, _args, { database }) =>
        database.listEntry.count({ where }),
    }),
    entries: t.prismaField({
      type: [ListedMovie],
      // The page size is already counted on `Viewer.list`.
      complexity: { field: 1, multiplier: 1 },
      resolve: (query, { where, skip, take }, _args, { database }) =>
        database.listEntry.findMany({
          ...query,
          where,
          skip,
          take,
          orderBy: [{ addedAt: 'desc' }, { itemId: 'asc' }],
        }),
    }),
  }),
});

// Lists are private, so they are only reachable from the member who owns them.
builder.objectFields(ViewerType, (t) => ({
  list: t.field({
    type: ListPage,
    description: 'The newest entry comes first.',
    args: {
      name: t.arg({ type: ListType, required: true }),
      limit: t.arg.int({ required: true, defaultValue: 24 }),
      offset: t.arg.int({ required: true, defaultValue: 0 }),
    },
    complexity: ({ limit }) => ({ field: 1, multiplier: Math.max(1, limit) }),
    resolve: ({ id }, { name, ...page }) => ({
      where: { userId: id, list: name, item: publishedMovies },
      ...toPage(page),
    }),
  }),
  listed: t.prismaField({
    type: [ListedMovie],
    description: 'Which of these movies are on a list. It leaves out the rest.',
    args: { slugs: t.arg.stringList({ required: true }) },
    resolve: (query, { id }, { slugs }, { database }) => {
      if (slugs.length > MOST_SLUGS)
        throw badInput(`slugs can have up to ${MOST_SLUGS} movies.`);
      return database.listEntry.findMany({
        ...query,
        where: {
          userId: id,
          item: { ...publishedMovies, slug: { in: slugs } },
        },
      });
    },
  }),
}));

builder.mutationField('setList', (t) =>
  t.field({
    type: ListType,
    nullable: true,
    description:
      'Puts a movie on a list, and takes it off the other one. Leave out the list to remove the movie.',
    args: {
      slug: t.arg.string({ required: true }),
      list: t.arg({ type: ListType }),
    },
    resolve: async (_root, { slug, list }, context) => {
      const { id: userId } = await requireViewer(context);
      const { database } = context;
      const item = await database.catalogItem.findFirst({
        where: { ...publishedMovies, slug },
        select: { id: true },
      });
      if (!item) throw badInput('We do not have this movie.');
      const entry = { userId, itemId: item.id };
      if (!list) {
        await database.listEntry.deleteMany({ where: entry });
        return null;
      }
      await database.listEntry.upsert({
        where: { userId_itemId: entry },
        create: { ...entry, list },
        update: { list, addedAt: new Date() },
      });
      return list;
    },
  }),
);
