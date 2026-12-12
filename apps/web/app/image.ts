import { requestImage } from '@shelfspace/api-client/request.server';
import type { Route } from './+types/image';

/** Browsers never reach the API, so the site passes images on. */
export const loader = ({ params }: Route.LoaderArgs) =>
  requestImage(params.name);
