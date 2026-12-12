import { builder } from '../../graphql/builder.ts';
import { publishedMovies } from '../catalog/published.ts';
import { toSlug } from '../catalog/slug.ts';
import { decadeOf } from './decades.ts';
import { MovieSort, sortsFor } from './movie-sort.ts';

type Choice = { slug: string; name: string; movieCount: number };

const FilterChoice = builder.objectRef<Choice>('FilterChoice');
FilterChoice.implement({
  fields: (t) => ({
    slug: t.exposeString('slug'),
    name: t.exposeString('name'),
    movieCount: t.exposeInt('movieCount'),
  }),
});

const MovieFilters = builder.objectRef<object>('MovieFilters');
MovieFilters.implement({
  description: 'Every choice that finds at least one movie.',
  fields: (t) => ({
    genres: t.field({
      type: [FilterChoice],
      resolve: async (_parent, _args, { database }): Promise<Choice[]> => {
        const genres = await database.genre.findMany({
          where: { items: { some: publishedMovies } },
          include: {
            _count: { select: { items: { where: publishedMovies } } },
          },
          orderBy: { name: 'asc' },
        });
        return genres.map(({ slug, name, _count }) => ({
          slug,
          name,
          movieCount: _count.items,
        }));
      },
    }),
    decades: t.field({
      type: [FilterChoice],
      resolve: async (_parent, _args, { database }): Promise<Choice[]> => {
        const years = await database.catalogItem.groupBy({
          by: ['year'],
          where: publishedMovies,
          _count: true,
          orderBy: { year: 'asc' },
        });
        const counts = new Map<string, number>();
        for (const { year, _count } of years) {
          const decade = decadeOf(year);
          counts.set(decade, (counts.get(decade) ?? 0) + _count);
        }
        return [...counts].map(([decade, movieCount]) => ({
          slug: decade,
          name: decade,
          movieCount,
        }));
      },
    }),
    services: t.field({
      type: [FilterChoice],
      resolve: async (_parent, _args, { database }): Promise<Choice[]> => {
        const services = await database.streamingService.findMany({
          include: {
            offers: {
              where: { movie: { item: publishedMovies } },
              distinct: ['movieId'],
              select: { movieId: true },
            },
          },
          orderBy: { name: 'asc' },
        });
        return services
          .map(({ slug, name, offers }) => ({
            slug,
            name,
            movieCount: offers.length,
          }))
          .filter(({ movieCount }) => movieCount > 0);
      },
    }),
    countries: t.field({
      type: [FilterChoice],
      resolve: async (_parent, _args, { database }): Promise<Choice[]> => {
        const movies = await database.movie.findMany({
          where: { item: publishedMovies },
          select: { countries: true },
        });
        const counts = new Map<string, number>();
        for (const country of movies.flatMap(({ countries }) => countries))
          counts.set(country, (counts.get(country) ?? 0) + 1);
        return [...counts]
          .map(([name, movieCount]) => ({
            slug: toSlug(name),
            name,
            movieCount,
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'en'));
      },
    }),
    sorts: t.field({
      type: [MovieSort],
      description: 'The first one is the default.',
      resolve: (_parent, _args, { showCriticScores }) =>
        sortsFor(showCriticScores),
    }),
  }),
});

builder.queryField('movieFilters', (t) =>
  t.field({ type: MovieFilters, resolve: () => ({}) }),
);
