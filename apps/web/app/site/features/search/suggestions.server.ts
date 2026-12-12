import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';

const LONGEST_SEARCH = 100;

const SuggestionsQuery = graphql(`
  query Suggestions($search: String!) {
    suggestedMovies(search: $search) {
      slug
      title
      year
      directors
      poster {
        src
        width
        height
      }
    }
  }
`);

/** Repeats the words, because an older answer can arrive after a newer one. */
export async function suggestMovies(text: string) {
  const words = text.trim().slice(0, LONGEST_SEARCH);
  if (!words) return { words, movies: [] };
  const { suggestedMovies } = await request(SuggestionsQuery, {
    search: words,
  });
  return { words, movies: suggestedMovies };
}
