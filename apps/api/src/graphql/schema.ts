import { builder } from './builder.ts';
import '../features/accounts/viewer-query.ts';
import '../features/members/member-changes.ts';
import '../features/members/member-queries.ts';
import '../features/import/import-changes.ts';
import '../features/import/import-queries.ts';
import '../features/lists/custom-lists.ts';
import '../features/lists/lists.ts';
import '../features/movies/admin-movies.ts';
import '../features/movies/movie-changes.ts';
import '../features/movies/movie-filters.ts';
import '../features/movies/movie-queries.ts';
import '../features/movies/suggested-movies.ts';
import '../features/movies/related-movies.ts';
import '../features/movies/shuffled-movies.ts';
import '../features/roles/roles.ts';

export const schema = builder.toSchema();
