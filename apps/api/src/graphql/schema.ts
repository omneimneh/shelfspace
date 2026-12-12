import { builder } from './builder.ts';
import '../features/accounts/viewer-query.ts';
import '../features/movies/movie-filters.ts';
import '../features/movies/movie-queries.ts';
import '../features/movies/related-movies.ts';

export const schema = builder.toSchema();
