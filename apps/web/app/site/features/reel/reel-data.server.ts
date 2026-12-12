import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { movieFields } from '../catalog/movie.ts';

/** Enough to surprise, and few enough to turn through in one go. */
const REEL_SIZE = 24;

const ReelQuery = graphql(
  `
    query Reel($seed: String!, $limit: Int!) {
      shuffledMovies(seed: $seed, limit: $limit) {
        ...MovieFields
        overview
      }
    }
  `,
  [movieFields],
);

/** Everyone gets the same reel today, so friends can pick together. */
export async function getReel(query: URLSearchParams) {
  const mix = query.get('mix') ?? '';
  const today = new Date().toISOString().slice(0, 10);
  const seed = /^\d{1,12}$/.test(mix) ? mix : today;
  const { shuffledMovies } = await request(ReelQuery, {
    seed,
    limit: REEL_SIZE,
  });
  return { seed, movies: shuffledMovies };
}

export type ReelMovie = Awaited<ReturnType<typeof getReel>>['movies'][number];
