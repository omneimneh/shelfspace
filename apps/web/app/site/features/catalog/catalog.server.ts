import type { Movie, MovieDetails } from './movie.ts';
import { sampleDetails } from './sample-details.ts';
import { sampleMovies } from './sample-movies.ts';

/** Critic scores need permission from their owners before they go public. */
export function showsCriticScores() {
  return process.env.SHOW_CRITIC_SCORES === 'true';
}

/** When scores are off, they never leave the server. */
export function listMovies(showScores = showsCriticScores()): Movie[] {
  return showScores
    ? sampleMovies
    : sampleMovies.map(({ scores: _hidden, ...movie }) => movie);
}

export function getDetails(slug: string): MovieDetails {
  const details = sampleDetails[slug];
  if (!details) throw new Error(`No details for ${slug}`);
  return details;
}
