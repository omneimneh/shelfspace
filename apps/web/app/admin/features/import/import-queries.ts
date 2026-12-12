import { graphql } from '@shelfspace/api-client/graphql';

export const matchFields = graphql(`
  fragment MatchFields on MovieMatch {
    kind
    movie {
      id
      title
      year
      directors
      countries
      minutes
      imdbId
    }
  }
`);

export const FindQuery = graphql(
  `
    query FindOpenMovies($search: String, $ids: [String!]) {
      findOpenMovies(search: $search, ids: $ids) {
        wikidataId
        title
        year
        directors
        countries
        minutes
        imdbId
        poster {
          url
          width
          height
        }
        match {
          ...MatchFields
        }
      }
    }
  `,
  [matchFields],
);

export const MatchQuery = graphql(
  `
    query MatchMovies($movies: [MovieFactsInput!]!) {
      matchMovies(movies: $movies) {
        ...MatchFields
      }
    }
  `,
  [matchFields],
);

export const ImportOpen = graphql(`
  mutation ImportOpenMovie($id: String!) {
    importMovies(wikidataIds: [$id]) {
      id
    }
  }
`);

export const ImportOwn = graphql(`
  mutation ImportOwnMovie($movie: MovieInput!) {
    createMovie(movie: $movie) {
      id
    }
  }
`);

export const Complete = graphql(`
  mutation CompleteMovie($id: ID!, $wikidataId: String!) {
    completeMovie(id: $id, wikidataId: $wikidataId) {
      id
    }
  }
`);
