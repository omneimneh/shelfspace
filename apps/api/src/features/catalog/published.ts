import type { Prisma } from '../../database/generated/client.ts';

/** Drafts must never reach the public site, so every public query starts here. */
export const publishedMovies = {
  kind: 'MOVIE',
  status: 'PUBLISHED',
} satisfies Prisma.CatalogItemWhereInput;
