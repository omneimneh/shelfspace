import { graphql, type ResultOf } from '../../api/graphql.ts';

export const imageFields = graphql(`
  fragment ImageFields on Image {
    src
    width
    height
    file
    author
    source
    license {
      name
      url
    }
  }
`);

/** What every shelf needs to show a movie. */
export const movieFields = graphql(
  `
    fragment MovieFields on Movie {
      slug
      title
      year
      genre
      directors
      glow
      services
      scores {
        rottenTomatoes
        metacritic
      }
      poster {
        ...ImageFields
      }
    }
  `,
  [imageFields],
);

export type SourcedImage = ResultOf<typeof imageFields>;
export type Movie = ResultOf<typeof movieFields>;
