import { graphql, type ResultOf } from '@shelfspace/api-client/graphql';
import { request } from '@shelfspace/api-client/request.server';
import { listAllMovies } from '../catalog/catalog.server.ts';
import { movieFields } from '../catalog/movie.ts';

const FeaturedMoviesQuery = graphql(
  `
    query FeaturedMovies {
      featuredMovies {
        ...MovieFields
        minutes
        trailerId
        cast {
          name
        }
        feature {
          hook
          thumbnailSrc
          focus
          focusSmall
          scene {
            src
          }
        }
      }
    }
  `,
  [movieFields],
);

const HERO_CAST = 3;

type FeaturedMovie = ResultOf<
  typeof FeaturedMoviesQuery
>['featuredMovies'][number];

export async function getHomeData() {
  const [movies, { featuredMovies }] = await Promise.all([
    listAllMovies(),
    request(FeaturedMoviesQuery, {}),
  ]);
  return { movies, featured: featuredMovies.flatMap(toHeroMovie) };
}

function toHeroMovie({ feature, cast, ...movie }: FeaturedMovie) {
  if (!feature) return [];
  const { hook, thumbnailSrc, focus, focusSmall, scene } = feature;
  return [
    {
      ...movie,
      hook,
      cast: cast.slice(0, HERO_CAST).map(({ name }) => name),
      scene: { src: scene.src, thumbnail: thumbnailSrc, focus, focusSmall },
    },
  ];
}

export type HeroMovie = ReturnType<typeof toHeroMovie>[number];
