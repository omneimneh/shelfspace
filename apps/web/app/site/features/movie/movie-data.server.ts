import { graphql } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { movieFields } from '../catalog/movie.ts';
import { groupOffers } from './offers.ts';
import { describeReason } from './related.ts';

const MovieQuery = graphql(
  `
    query Movie($slug: String!) {
      movie(slug: $slug) {
        ...MovieFields
        overview
        minutes
        writers
        composers
        countries
        imdbId
        trailerId
        cast {
          name
          role
        }
        offers {
          countryCode
          service
          access
        }
        feature {
          hook
          focus
          focusSmall
          scene {
            src
          }
        }
        related {
          reason
          name
          movies {
            ...MovieFields
          }
        }
      }
    }
  `,
  [movieFields],
);

export async function getMovieData(slug: string) {
  const { movie: answer } = await request(MovieQuery, { slug });
  if (!answer) return null;
  const { offers, feature, related, ...movie } = answer;
  return {
    movie,
    hook: feature?.hook,
    scene: feature
      ? {
          src: feature.scene.src,
          focus: feature.focus,
          focusSmall: feature.focusSmall,
        }
      : undefined,
    related: related.map((group) => ({
      name: describeReason(group),
      movies: group.movies,
    })),
    availability: groupOffers(offers),
  };
}

export type MovieData = NonNullable<Awaited<ReturnType<typeof getMovieData>>>;
