import { graphql } from '../../api/graphql.ts';
import { request } from '../../api/request.server.ts';
import { imageFields } from '../catalog/movie.ts';

const FramesQuery = graphql(
  `
    query Frames {
      featuredMovies {
        slug
        title
        feature {
          scene {
            ...ImageFields
          }
        }
      }
    }
  `,
  [imageFields],
);

/** Lists the film frames on the site, with their sources. */
export async function listFrames() {
  const { featuredMovies } = await request(FramesQuery);
  return featuredMovies.flatMap(({ slug, title, feature }) =>
    feature ? [{ id: `${slug}-frame`, title, credit: feature.scene }] : [],
  );
}
