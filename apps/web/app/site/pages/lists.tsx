import { requireViewer } from '../features/account/viewer.server.ts';
import type { Route } from './+types/lists';

export { default, meta } from './unfinished.tsx';

export async function loader({ request }: Route.LoaderArgs) {
  await requireViewer(request);
  return null;
}
