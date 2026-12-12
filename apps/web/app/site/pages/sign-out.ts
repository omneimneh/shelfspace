import { redirect } from 'react-router';
import { postAuth } from '../features/account/auth.server.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/sign-out';

/** Only a form can sign out. Another site could open a link. */
export const loader = () => redirect(paths.home);

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await postAuth(request, '/sign-out');
  return redirect(paths.home, { headers });
}
