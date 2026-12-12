import { badInput } from '../../graphql/bad-input.ts';
import { builder } from '../../graphql/builder.ts';
import { requirePermission } from '../accounts/access.ts';
import { AdminMovie, PosterLicense } from '../movies/admin-movie-type.ts';
import { CastMember } from '../movies/movie-type.ts';
import { findMatches, type Match, type MatchKind } from './matches.ts';
import type { OpenMovie, OpenPoster } from './open-data.ts';

const MOST_IDS = 30;
const MOST_FACTS = 200;
const LONGEST_SEARCH = 100;

const MatchKindType = builder.enumType('MatchKind', {
  values: {
    SAME: { description: 'Both have the same IMDb page.' },
    POSSIBLE: { description: 'The title and the year match.' },
    OTHER_VERSION: { description: 'Only the title matches.' },
  } satisfies Record<MatchKind, object>,
});

const MovieMatch = builder.objectRef<Match>('MovieMatch').implement({
  description: 'A movie in our catalog that an incoming movie may repeat.',
  fields: (t) => ({
    kind: t.expose('kind', { type: MatchKindType }),
    movie: t.prismaField({
      type: AdminMovie,
      resolve: (query, { movie }, _args, { database }) =>
        database.catalogItem.findUniqueOrThrow({
          ...query,
          where: { id: movie.id },
        }),
    }),
  }),
});

const OpenPosterType = builder.objectRef<OpenPoster>('OpenPoster').implement({
  fields: (t) => ({
    url: t.exposeString('url'),
    width: t.exposeInt('width'),
    height: t.exposeInt('height'),
    license: t.expose('license', { type: PosterLicense }),
  }),
});

type Found = OpenMovie & { match: Match | null };

const FoundMovie = builder.objectRef<Found>('FoundMovie').implement({
  description: 'A movie from Wikidata that we could import.',
  fields: (t) => ({
    wikidataId: t.exposeID('wikidataId'),
    title: t.exposeString('title'),
    year: t.exposeInt('year'),
    genre: t.exposeString('genre'),
    minutes: t.exposeInt('minutes', { nullable: true }),
    imdbId: t.exposeString('imdbId', { nullable: true }),
    countries: t.exposeStringList('countries'),
    directors: t.exposeStringList('directors'),
    cast: t.field({ type: [CastMember], resolve: ({ cast }) => cast }),
    poster: t.expose('poster', {
      type: OpenPosterType,
      nullable: true,
      description: 'Empty when Commons has none that we may show.',
    }),
    match: t.expose('match', { type: MovieMatch, nullable: true }),
  }),
});

const FactsInput = builder.inputType('MovieFactsInput', {
  fields: (t) => ({
    title: t.string({ required: true }),
    year: t.int({ required: true }),
    imdbId: t.string(),
  }),
});

builder.queryFields((t) => ({
  findOpenMovies: t.field({
    type: [FoundMovie],
    description: 'Finds movies on Wikidata, by words or by ids.',
    args: {
      search: t.arg.string(),
      ids: t.arg.stringList({ description: 'Wikidata ids or IMDb ids.' }),
    },
    complexity: { field: 1, multiplier: MOST_IDS },
    resolve: async (_root, { search, ids }, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      const { openData, database } = context;
      const words = search?.trim() ?? '';
      if (words.length > LONGEST_SEARCH)
        throw badInput(`search can have up to ${LONGEST_SEARCH} characters.`);
      if (ids && ids.length > MOST_IDS)
        throw badInput(`Enter up to ${MOST_IDS} ids at a time.`);
      const wrong = ids?.find((id) => !/^(Q\d{1,12}|tt\d{7,10})$/.test(id));
      if (wrong)
        throw badInput(`${wrong.slice(0, 30)} is not a Wikidata or IMDb id.`);
      const found = words
        ? await openData.search(words)
        : await openData.lookUp(ids ?? []);
      const movies = await openData.load([...new Set(found)]);
      const matches = await findMatches(database, movies);
      return movies.map((movie, index) => ({
        ...movie,
        match: matches[index] ?? null,
      }));
    },
  }),
  matchMovies: t.field({
    type: t.listRef(MovieMatch, { nullable: true }),
    description:
      'Finds a possible duplicate for each movie, in the same order.',
    args: { movies: t.arg({ type: [FactsInput], required: true }) },
    complexity: { field: 1, multiplier: 30 },
    resolve: async (_root, { movies }, context) => {
      await requirePermission(context, 'EDIT_MOVIES');
      if (movies.length > MOST_FACTS)
        throw badInput(`Check up to ${MOST_FACTS} movies at a time.`);
      return findMatches(context.database, movies);
    },
  }),
}));
