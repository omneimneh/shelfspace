import { data, redirect } from 'react-router';
import { loadRoles } from '../features/roles/roles.server.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/first-role';

/** Opens the first role that can change, or the first one. */
export async function loader({ request }: Route.LoaderArgs) {
  const { roles } = await loadRoles(request);
  const role = roles.find(({ isFixed }) => !isFixed) ?? roles[0];
  throw role ? redirect(paths.role(role.id)) : data(null, { status: 404 });
}

export default () => null;
