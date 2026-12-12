import { redirect } from 'react-router';
import { getViewer } from '../features/account/viewer.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/lists';

export { default, meta } from './unfinished.tsx';

export function loader({ request }: Route.LoaderArgs) {
  if (!getViewer(request)) throw redirect(paths.signIn(paths.lists));
  return null;
}
